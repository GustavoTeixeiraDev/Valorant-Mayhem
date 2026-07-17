// ============================================================================
// state/runStore.ts
// Máquina de estado da run (Zustand). Orquestra domain + engine.
// A UI só lê estado e dispara ações — nunca calcula regra de jogo aqui.
// ============================================================================

import { create } from "zustand";
import { Team, Player, Role, ROLES, StatKey, TraitId } from "@/domain";
import {
  Difficulty,
  DIFFICULTIES,
  RNG,
  Reward,
  RunEffect,
  EffectTarget,
  EventOption,
  deriveSeed,
  rollTeams,
  openRolesOf,
  resolveDraftRole,
  isRosterComplete,
  generateEnemy,
  generateBoss,
  generateEndlessEnemy,
  generateRewards,
  rollEvent,
  shouldTriggerEvent,
  simulateMatch,
  SimContext,
  SHOP,
  rollShopTrait,
} from "@/engine";
import { MAPS, hydratePlayer, getPlayerData } from "@/data";
import {
  BattleState,
  DraftState,
  GamePhase,
  PendingEvent,
  PendingReward,
  RunState,
} from "./types";

interface StoreState {
  phase: GamePhase;
  run: RunState | null;
  draft: DraftState;
  battle: BattleState;
  reward: PendingReward;
  event: PendingEvent;
  shopReturn: GamePhase; // fase para onde a loja volta ao fechar
  rev: number; // força re-render após mutar instâncias mutáveis

  // ações de navegação
  goToDifficulty: () => void;
  backToMenu: () => void;

  // run
  startRun: (difficulty: Difficulty, seed?: number) => void;

  // draft
  rerollDraft: () => void;
  selectDraftTeam: (teamId: string) => void;
  selectTargetRole: (role: Role | null) => void;
  draftPlayer: (playerId: string) => void;

  // loja
  openShop: () => void;
  closeShop: () => void;
  buyStatUpgrade: (playerId: string, stat: StatKey) => void;
  buyOverallUpgrade: (playerId: string) => void;
  buyTrait: (playerId: string) => void;
  buyReroll: () => void;
  buyHeal: () => void;
  buyTeamOverall: () => void;

  // batalha
  beginBattle: () => void;
  resolveBattle: () => void; // calcula o resultado (sem navegar)
  concludeBattle: () => void; // navega após o jogador ver o resultado
  retryStage: () => void;

  // pós-batalha
  chooseReward: (reward: Reward, targetPlayerId?: string) => void;
  resolveEvent: (option: EventOption) => void;
  advanceStage: () => void;

  // endless
  enterEndless: () => void;
}

// Deriva uma seed nova e determinística a partir de um rótulo de passo.
function stepSeed(run: RunState, salt: number): number {
  return deriveSeed(run.seed, run.stage * 1000 + run.endlessLevel * 97 + salt);
}

// Debita créditos se houver saldo. Retorna true se a compra pôde ocorrer.
function spend(run: RunState, cost: number): boolean {
  if (run.credits < cost) return false;
  run.credits -= cost;
  return true;
}

// Roles já preenchidas no roster atual.
function filledRoles(run: RunState): Role[] {
  return run.roster
    .getSlots()
    .filter((s) => s.player !== null)
    .map((s) => s.role);
}

export const useRun = create<StoreState>((set, get) => ({
  phase: "menu",
  run: null,
  draft: { teams: null, selectedTeam: null, targetRole: null },
  battle: { enemy: null, map: null, isBoss: false, result: null },
  reward: { choices: [], awaitingPlayer: null },
  event: { event: null },
  shopReturn: "preBattle",
  rev: 0,

  goToDifficulty: () => set({ phase: "difficulty" }),
  backToMenu: () =>
    set({
      phase: "menu",
      run: null,
      draft: { teams: null, selectedTeam: null, targetRole: null },
      battle: { enemy: null, map: null, isBoss: false, result: null },
      reward: { choices: [], awaitingPlayer: null },
      event: { event: null },
    }),

  // --- RUN -------------------------------------------------------------------
  startRun: (difficulty, seed) => {
    const cfg = DIFFICULTIES[difficulty];
    const runSeed = seed ?? Math.floor(Math.random() * 0xffffffff);
    const run: RunState = {
      seed: runSeed,
      difficulty: cfg,
      stage: 1,
      totalStages: cfg.stages,
      credits: cfg.startingCredits,
      rerolls: cfg.draftRerolls,
      morale: 100,
      maxMorale: 100,
      roster: new Team("Seu Time"),
      usedPlayerIds: new Set(),
      isEndless: false,
      endlessLevel: 0,
      wins: 0,
    };
    const rng = new RNG(deriveSeed(runSeed, 1));
    const teams = rollTeams(run.usedPlayerIds, [...ROLES], rng);
    set({
      run,
      phase: "draft",
      draft: { teams, selectedTeam: null, targetRole: null },
      rev: get().rev + 1,
    });
  },

  // --- DRAFT -----------------------------------------------------------------
  rerollDraft: () => {
    const { run, draft } = get();
    if (!run || run.rerolls <= 0) return;
    run.rerolls -= 1;
    const open = openRolesOf(filledRoles(run));
    const rng = new RNG(stepSeed(run, 500 + open.length * 7 + run.rerolls));
    const teams = rollTeams(run.usedPlayerIds, open, rng);
    const targetRole =
      draft.targetRole && open.includes(draft.targetRole) ? draft.targetRole : null;
    set({
      draft: { teams, selectedTeam: null, targetRole },
      rev: get().rev + 1,
    });
  },

  selectDraftTeam: (teamId) => {
    const { draft } = get();
    const team = draft.teams?.find((t) => t.id === teamId) ?? null;
    set({ draft: { ...draft, selectedTeam: team } });
  },

  selectTargetRole: (role) => {
    const { run, draft } = get();
    if (!run) return;
    // só permite mirar uma posição ainda aberta
    if (role && !openRolesOf(filledRoles(run)).includes(role)) return;
    set({ draft: { ...draft, targetRole: role } });
  },

  draftPlayer: (playerId) => {
    const { run, draft } = get();
    if (!run || !draft.selectedTeam) return;
    const open = openRolesOf(filledRoles(run));
    const role = resolveDraftRole(getPlayerData(playerId), open, draft.targetRole);
    if (!role) return; // jogador não cobre nenhuma posição aberta

    run.roster.assign(role, hydratePlayer(playerId));
    run.usedPlayerIds.add(playerId);

    if (isRosterComplete(filledRoles(run))) {
      prepareBattle(get, set);
      return;
    }
    const open2 = openRolesOf(filledRoles(run));
    const rng = new RNG(stepSeed(run, 600 + open2.length));
    const teams = rollTeams(run.usedPlayerIds, open2, rng);
    const targetRole =
      draft.targetRole && open2.includes(draft.targetRole) ? draft.targetRole : null;
    set({
      draft: { teams, selectedTeam: null, targetRole },
      rev: get().rev + 1,
    });
  },

  // --- LOJA ------------------------------------------------------------------
  openShop: () => set({ shopReturn: get().phase, phase: "shop" }),
  closeShop: () => set({ phase: get().shopReturn }),

  buyStatUpgrade: (playerId, stat) => {
    const { run } = get();
    if (!run || !spend(run, SHOP.prices.statUpgrade)) return;
    applyEffect(run, {
      type: "stat",
      target: { kind: "player", playerId },
      stat,
      amount: SHOP.statAmount,
      source: "Loja",
    });
    set({ rev: get().rev + 1 });
  },

  buyOverallUpgrade: (playerId) => {
    const { run } = get();
    if (!run || !spend(run, SHOP.prices.overallUpgrade)) return;
    applyEffect(run, {
      type: "stat",
      target: { kind: "player", playerId },
      stat: "overall",
      amount: SHOP.overallAmount,
      source: "Loja",
    });
    set({ rev: get().rev + 1 });
  },

  buyTrait: (playerId) => {
    const { run } = get();
    if (!run || !spend(run, SHOP.prices.trait)) return;
    const rng = new RNG(stepSeed(run, 700 + run.credits));
    applyEffect(run, {
      type: "trait",
      target: { kind: "player", playerId },
      trait: rollShopTrait(rng),
      source: "Loja",
    });
    set({ rev: get().rev + 1 });
  },

  buyReroll: () => {
    const { run } = get();
    if (!run || !spend(run, SHOP.prices.reroll)) return;
    run.rerolls += 1;
    set({ rev: get().rev + 1 });
  },

  buyHeal: () => {
    const { run } = get();
    if (!run || run.morale >= run.maxMorale) return;
    if (!spend(run, SHOP.prices.heal)) return;
    applyEffect(run, { type: "heal", amount: SHOP.healAmount });
    set({ rev: get().rev + 1 });
  },

  buyTeamOverall: () => {
    const { run } = get();
    if (!run || !spend(run, SHOP.prices.teamOverall)) return;
    applyEffect(run, {
      type: "stat",
      target: { kind: "all" },
      stat: "overall",
      amount: SHOP.teamOverallAmount,
      source: "Loja",
    });
    set({ rev: get().rev + 1 });
  },

  // --- BATALHA ---------------------------------------------------------------
  beginBattle: () => set({ phase: "battle" }),

  resolveBattle: () => {
    const { run, battle } = get();
    if (!run || !battle.enemy || !battle.map) return;
    const ctx: SimContext = {
      map: battle.map,
      stage: run.stage,
      totalStages: run.totalStages,
      isBoss: battle.isBoss,
      isEndless: run.isEndless,
    };
    const seed = stepSeed(run, 42);
    const result = simulateMatch(run.roster, battle.enemy, ctx, seed);

    if (result.win) {
      run.wins += 1;
    } else {
      // derrota: perde moral (não navega ainda; o jogador vê o resultado).
      run.morale = Math.max(0, run.morale - 34);
    }
    set({ battle: { ...battle, result }, rev: get().rev + 1 });
  },

  concludeBattle: () => {
    const { run, battle } = get();
    if (!run || !battle.result) return;

    if (battle.result.win) {
      if (battle.isBoss && !run.isEndless) {
        set({ phase: "victory" });
        return;
      }
      const rng = new RNG(stepSeed(run, 77));
      const choices = generateRewards(run.difficulty, rng);
      set({ reward: { choices, awaitingPlayer: null }, phase: "reward" });
    } else if (run.morale <= 0) {
      set({ phase: "defeat" });
    } else {
      // derrota não-fatal: refaz a fase com um novo inimigo.
      prepareBattle(get, set, true);
    }
  },

  retryStage: () => {
    // re-rola o inimigo da MESMA fase (após uma derrota não-fatal).
    prepareBattle(get, set, true);
  },

  // --- REWARD ----------------------------------------------------------------
  chooseReward: (reward, targetPlayerId) => {
    const { run, reward: pending } = get();
    if (!run) return;

    if (reward.scope === "player" && !targetPlayerId) {
      // aguarda a UI escolher o jogador-alvo
      set({ reward: { ...pending, awaitingPlayer: reward } });
      return;
    }

    for (const eff of reward.effects) {
      applyEffect(run, retarget(eff, targetPlayerId));
    }
    set({ reward: { choices: [], awaitingPlayer: null }, rev: get().rev + 1 });
    maybeEventThenAdvance(get, set);
  },

  // --- EVENT -----------------------------------------------------------------
  resolveEvent: (option) => {
    const { run } = get();
    if (!run) return;
    for (const eff of option.effects) applyEffect(run, eff);
    set({ event: { event: null }, rev: get().rev + 1 });
    doAdvanceStage(get, set);
  },

  // --- AVANÇO DE FASE --------------------------------------------------------
  advanceStage: () => doAdvanceStage(get, set),

  enterEndless: () => {
    const { run } = get();
    if (!run) return;
    run.isEndless = true;
    run.endlessLevel = 1;
    run.morale = Math.min(run.maxMorale, run.morale + 30); // fôlego para o Endless
    prepareEndlessBattle(get, set);
  },
}));

// ============================================================================
// Helpers de transição (fora do objeto para reuso).
// ============================================================================

type Get = () => StoreState;
type Set = (partial: Partial<StoreState>) => void;

function prepareBattle(get: Get, set: Set, retry = false): void {
  const run = get().run!;
  const isBoss = run.stage >= run.totalStages;
  const rng = new RNG(stepSeed(run, retry ? 999 : 10));
  const enemy = isBoss
    ? generateBoss(run.stage, run.difficulty, rng)
    : generateEnemy(run.stage, run.difficulty, rng);
  const map = rng.pick(MAPS);
  set({
    phase: "preBattle",
    battle: { enemy, map, isBoss, result: null },
    draft: { teams: null, selectedTeam: null, targetRole: null },
    rev: get().rev + 1,
  });
}

function prepareEndlessBattle(get: Get, set: Set): void {
  const run = get().run!;
  const rng = new RNG(stepSeed(run, 20));
  const enemy = generateEndlessEnemy(run.endlessLevel, run.difficulty, rng);
  const map = rng.pick(MAPS);
  set({
    phase: "preBattle",
    battle: { enemy, map, isBoss: false, result: null },
    rev: get().rev + 1,
  });
}

function maybeEventThenAdvance(get: Get, set: Set): void {
  const run = get().run!;
  const rng = new RNG(stepSeed(run, 88));
  if (shouldTriggerEvent(run.difficulty.eventChance, rng)) {
    const event = rollEvent(rng);
    set({ event: { event }, phase: "event", rev: get().rev + 1 });
  } else {
    doAdvanceStage(get, set);
  }
}

function doAdvanceStage(get: Get, set: Set): void {
  const run = get().run!;
  if (run.isEndless) {
    run.endlessLevel += 1;
    prepareEndlessBattle(get, set);
    return;
  }
  run.stage += 1;
  prepareBattle(get, set);
}

// --- Aplicação de efeitos ----------------------------------------------------

function retarget(eff: RunEffect, playerId?: string): RunEffect {
  if (
    (eff.type === "stat" || eff.type === "trait") &&
    eff.target.kind === "player" &&
    playerId
  ) {
    return { ...eff, target: { kind: "player", playerId } };
  }
  return eff;
}

function applyEffect(run: RunState, eff: RunEffect): void {
  switch (eff.type) {
    case "credits":
      run.credits = Math.max(0, run.credits + eff.amount);
      break;
    case "rerolls":
      run.rerolls = Math.max(0, run.rerolls + eff.amount);
      break;
    case "heal":
      run.morale = clamp(run.morale + eff.amount, 0, run.maxMorale);
      break;
    case "maxHeal":
      run.maxMorale += eff.amount;
      run.morale = clamp(run.morale + eff.amount, 0, run.maxMorale);
      break;
    case "stat":
      for (const p of resolveTargets(run, eff.target)) {
        p.addModifier({
          id: `${eff.source}-${eff.stat}-${p.id}-${run.stage}`,
          source: eff.source,
          stat: eff.stat as StatKey | "overall",
          amount: eff.amount,
        });
      }
      break;
    case "trait":
      for (const p of resolveTargets(run, eff.target)) {
        p.addTrait(eff.trait as TraitId);
      }
      break;
  }
}

function resolveTargets(run: RunState, target: EffectTarget): Player[] {
  const players = run.roster.getPlayers();
  switch (target.kind) {
    case "all":
      return players;
    case "random":
      return players.length ? [players[randomIndex(run, players.length)]] : [];
    case "role": {
      const p = run.roster.getPlayerForRole(target.role as Role);
      return p ? [p] : [];
    }
    case "player":
      return players.filter((p) => p.id === target.playerId);
  }
}

// randomness determinística para efeitos "random"
function randomIndex(run: RunState, n: number): number {
  const rng = new RNG(stepSeed(run, 321));
  return rng.int(0, n - 1);
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}
