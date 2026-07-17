// ============================================================================
// domain/GameMap.ts
// Model de mapa. Cada mapa modifica a batalha: viés atacante/defensor,
// e quais estatísticas ele recompensa (aplicado no engine de simulação).
// ============================================================================

import type { MapName, StatKey } from "./types";

export interface GameMapData {
  name: MapName;
  // Viés estrutural do mapa. Mutuamente informativos para traits/engine.
  attackSided: boolean;
  defenseSided: boolean;
  // Estatísticas que este mapa favorece (peso extra no engine).
  favoredStats: StatKey[];
  // Descrição curta para a UI.
  vibe: string;
}

export class GameMap {
  readonly name: MapName;
  readonly attackSided: boolean;
  readonly defenseSided: boolean;
  readonly favoredStats: StatKey[];
  readonly vibe: string;

  constructor(data: GameMapData) {
    this.name = data.name;
    this.attackSided = data.attackSided;
    this.defenseSided = data.defenseSided;
    this.favoredStats = data.favoredStats;
    this.vibe = data.vibe;
  }

  /** Retorna 1 se o mapa favorece a stat, caso contrário 0. */
  favors(stat: StatKey): boolean {
    return this.favoredStats.includes(stat);
  }
}
