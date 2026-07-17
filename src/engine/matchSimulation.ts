// ============================================================================
// engine/matchSimulation.ts
// O coração do jogo. O score de batalha é CALCULADO, não sorteado:
//   overall + balanço de roles + mapa + traits + experiência + comunicação +
//   liderança + sinergia + bônus de campeão + pequena aleatoriedade seedável.
// A aleatoriedade é um tempero (~±5%), nunca o fator dominante.
// ============================================================================

import { GameMap, Player, Team, TraitContext, ROLES, STAT_KEYS } from "@/domain";
import { RNG } from "./rng";

export interface PowerLine {
  label: string;
  value: number;
}

export interface TeamPower {
  total: number;
  lines: PowerLine[]; // breakdown transparente para a UI
}

export interface MatchResult {
  playerScore: number; // rounds (0–13)
  enemyScore: number;
  win: boolean;
  playerPower: TeamPower;
  enemyPower: TeamPower;
  map: GameMap;
  mvp: Player | null; // destaque do time do jogador
  log: string[]; // narrativa da partida
}

export interface SimContext {
  map: GameMap;
  stage: number;
  totalStages: number;
  isBoss: boolean;
  isEndless: boolean;
}

// --- Poder base (sem traits reativos) — usado para estimar o momentum --------

function basePower(team: Team, ctx: SimContext): number {
  const players = team.getPlayers();
  if (players.length === 0) return 0;

  let overall = 0;
  let mapScore = 0;
  for (const p of players) {
    const role = team.roleOf(p);
    overall += p.getEffectiveOverall(role, ctx.map);
    mapScore += p.getMapRating(ctx.map);
  }
  overall /= players.length;
  mapScore /= players.length;

  return overall * 5 + (mapScore - 72) * 0.5;
}

// --- Poder completo com breakdown -------------------------------------------

function computePower(
  team: Team,
  enemy: Team,
  ctx: SimContext,
  momentum: number,
  rng: RNG
): TeamPower {
  const players = team.getPlayers();
  const lines: PowerLine[] = [];

  // 1) Overall efetivo médio (com penalidade de role + mapa embutidos).
  const avgOverall =
    players.reduce((a, p) => a + p.getEffectiveOverall(team.roleOf(p), ctx.map), 0) /
    Math.max(1, players.length);
  const overallPts = round1(avgOverall * 5);
  lines.push({ label: "Overall do time", value: overallPts });

  // 2) Balanço de roles: cada role principal coberta por um jogador nativo.
  let roleBalance = 0;
  for (const role of ROLES) {
    if (role === "Flex") continue;
    const p = team.getPlayerForRole(role);
    if (p && (p.role === role || p.role === "Flex")) roleBalance += 6;
    else if (p) roleBalance += 2; // coberto, mas fora da role nativa
  }
  lines.push({ label: "Balanço de roles", value: roleBalance });

  // 3) Mapa: desvio médio das notas de mapa em relação ao neutro.
  const mapAvg =
    players.reduce((a, p) => a + p.getMapRating(ctx.map), 0) /
    Math.max(1, players.length);
  const mapPts = round1((mapAvg - 72) * 1.2);
  lines.push({ label: `Domínio de ${ctx.map.name}`, value: mapPts });

  // 4) Experiência + comunicação + liderança (o "cérebro" do time).
  const brainPts = round1(
    (team.getAverageStat("experience") - 70) * 0.4 +
      (team.getAverageStat("communication") - 70) * 0.4 +
      (team.getAverageStat("leadership") - 70) * 0.3
  );
  lines.push({ label: "Experiência & comunicação", value: brainPts });

  // 5) Sinergia do roster.
  const synergyPts = round1(team.calculateSynergy() * 0.6);
  lines.push({ label: "Sinergia", value: synergyPts });

  // 6) Traits — cada trait avalia o contexto e contribui.
  let traitPts = 0;
  const traitReasons: string[] = [];
  for (const p of players) {
    const tctx: TraitContext = {
      self: p,
      team,
      enemy,
      map: ctx.map,
      stage: ctx.stage,
      totalStages: ctx.totalStages,
      isBoss: ctx.isBoss,
      isEndless: ctx.isEndless,
      momentum,
    };
    for (const trait of p.getTraits()) {
      const c = trait.evaluate(tctx);
      if (c.flat !== 0) {
        traitPts += c.flat;
        if (c.reason) traitReasons.push(`${trait.icon} ${c.reason} (+${c.flat})`);
      }
    }
  }
  traitPts = round1(traitPts);
  lines.push({ label: "Traits", value: traitPts });
  // guarda os motivos para o log (via propriedade não-serializada)
  (lines as PowerLine[] & { reasons?: string[] }).reasons = traitReasons;

  // 7) Bônus de campeão / MVP.
  const champPts =
    team.championCount() * 2 +
    (team.hasChampionCore() ? 8 : 0) +
    team.mvpCount() * 3;
  lines.push({ label: "Aura de campeão", value: champPts });

  // 8) Pequena aleatoriedade (~±5% do subtotal). O tempero, nunca o prato.
  const subtotal = lines.reduce((a, l) => a + l.value, 0);
  const jitter = round1(subtotal * rng.float(-0.05, 0.05));
  lines.push({ label: "Fator jogo (RNG)", value: jitter });

  const total = round1(subtotal + jitter);
  return { total, lines };
}

// --- Simulação de série (até 13 rounds) -------------------------------------

export function simulateMatch(
  playerTeam: Team,
  enemyTeam: Team,
  ctx: SimContext,
  seed: number
): MatchResult {
  const rng = new RNG(seed);

  // Momentum provisório a partir do poder base (sem traits reativos).
  const pBase = basePower(playerTeam, ctx);
  const eBase = basePower(enemyTeam, ctx);
  const playerMomentum = Math.sign(pBase - eBase);
  const enemyMomentum = -playerMomentum;

  const playerPower = computePower(playerTeam, enemyTeam, ctx, playerMomentum, rng);
  const enemyPower = computePower(enemyTeam, playerTeam, ctx, enemyMomentum, rng);

  // Probabilidade por round via logística sobre a diferença de poder.
  const diff = playerPower.total - enemyPower.total;
  const pRoundWin = 1 / (1 + Math.exp(-diff / 22));

  let playerScore = 0;
  let enemyScore = 0;
  const log: string[] = [];
  log.push(`🗺️ Mapa: ${ctx.map.name} — ${ctx.map.vibe}`);

  // Melhor de 25 (primeiro a 13). Cada round tem a pequena variância do RNG.
  while (playerScore < 13 && enemyScore < 13) {
    if (rng.next() < pRoundWin) playerScore++;
    else enemyScore++;
    // overtime raro: se chegar 12–12, decide num único round extra
    if (playerScore === 12 && enemyScore === 12) {
      if (rng.next() < pRoundWin) playerScore++;
      else enemyScore++;
      break;
    }
  }

  const win = playerScore > enemyScore;
  const reasons =
    (playerPower.lines as PowerLine[] & { reasons?: string[] }).reasons ?? [];
  for (const r of reasons.slice(0, 4)) log.push(r);

  const mvp = pickMvp(playerTeam, ctx);
  if (mvp) log.push(`⭐ Destaque: ${mvp.name}`);
  log.push(win ? `✅ Vitória ${playerScore}-${enemyScore}` : `❌ Derrota ${playerScore}-${enemyScore}`);

  return {
    playerScore,
    enemyScore,
    win,
    playerPower,
    enemyPower,
    map: ctx.map,
    mvp,
    log,
  };
}

// MVP = maior soma ponderada de stats relevantes ao mapa.
function pickMvp(team: Team, ctx: SimContext): Player | null {
  const players = team.getPlayers();
  if (players.length === 0) return null;
  let best: Player | null = null;
  let bestScore = -Infinity;
  for (const p of players) {
    let s = p.getOverall();
    for (const key of STAT_KEYS) {
      if (ctx.map.favors(key)) s += p.getStat(key) * 0.3;
    }
    if (s > bestScore) {
      bestScore = s;
      best = p;
    }
  }
  return best;
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}
