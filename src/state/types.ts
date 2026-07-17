// ============================================================================
// state/types.ts
// Tipos da máquina de estado da run.
// ============================================================================

import { GameMap, Team, Role, PlayerData } from "@/domain";
import { DifficultyConfig, GameEvent, MatchResult, Reward } from "@/engine";
import { ChampionTeam } from "@/data";

// Fases do jogo (a máquina de estados). Espelha o GAME FLOW do design.
export type GamePhase =
  | "menu"
  | "difficulty"
  | "draft"
  | "preBattle"
  | "shop"
  | "battle"
  | "reward"
  | "event"
  | "victory"
  | "defeat"
  | "endless";

export interface DraftState {
  teams: ChampionTeam[] | null; // as 3 opções de time da rodada
  selectedTeam: ChampionTeam | null; // time escolhido (aguardando jogador)
  targetRole: Role | null; // posição aberta escolhida (null = qualquer)
}

export interface BattleState {
  enemy: Team | null;
  map: GameMap | null;
  isBoss: boolean;
  result: MatchResult | null;
}

export interface RunState {
  seed: number;
  difficulty: DifficultyConfig;
  stage: number; // 1..totalStages
  totalStages: number;
  credits: number;
  rerolls: number;
  morale: number; // "HP" da run
  maxMorale: number;
  roster: Team;
  usedPlayerIds: Set<string>;
  isEndless: boolean;
  endlessLevel: number;
  wins: number;
}

export interface PendingReward {
  choices: Reward[];
  // quando uma reward tem scope "player", guardamos qual foi escolhida até a
  // UI selecionar o jogador-alvo.
  awaitingPlayer: Reward | null;
}

export interface PendingEvent {
  event: GameEvent | null;
}

// Item da loja/roster para seleção de jogador em rewards.
export interface RosterPlayerRef {
  role: Role;
  data: PlayerData;
}
