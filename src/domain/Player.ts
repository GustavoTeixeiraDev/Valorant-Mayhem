// ============================================================================
// domain/Player.ts
// Model rico de jogador. NÃO é um objeto JSON solto — expõe comportamento.
// Guarda a stat base + modificadores acumulados durante a run.
// ============================================================================

import {
  PlayerData,
  PlayerStats,
  MapRatings,
  Role,
  Region,
  TraitId,
  StatKey,
  StatModifier,
  ChampionsYear,
  STAT_KEYS,
} from "./types";
import type { GameMap } from "./GameMap";
import { getTraits, Trait } from "./Trait";

const DEFAULT_MAP_RATING = 72; // nota neutra para mapas não listados
const OFF_ROLE_PENALTY = 0.9; // multiplicador ao jogar fora da role (sem Flex God)

export class Player {
  readonly id: string;
  readonly name: string;
  readonly team: string;
  readonly year: ChampionsYear;
  readonly role: Role;
  readonly secondaryRoles: Role[];
  readonly region: Region;
  readonly championWinner: boolean;
  readonly mvp: boolean;

  private readonly baseOverall: number;
  private readonly baseStats: PlayerStats;
  private readonly mapRatings: MapRatings;
  private readonly traitIds: TraitId[];

  // Modificadores acumulados na run (recompensas, eventos). Mutável por design.
  private modifiers: StatModifier[] = [];

  constructor(data: PlayerData) {
    this.id = data.id;
    this.name = data.name;
    this.team = data.team;
    this.year = data.year;
    this.role = data.role;
    this.secondaryRoles = data.secondaryRoles ?? [];
    this.region = data.region;
    this.baseOverall = data.overall;
    this.baseStats = { ...data.stats };
    this.mapRatings = { ...data.mapRatings };
    this.traitIds = [...data.traits];
    this.championWinner = data.championWinner;
    this.mvp = data.mvp;
  }

  // --- Identidade / consulta -------------------------------------------------

  get label(): string {
    return `${this.name} · ${this.team} ${this.year}`;
  }

  hasTrait(id: TraitId): boolean {
    return this.traitIds.includes(id);
  }

  getTraitIds(): TraitId[] {
    return [...this.traitIds];
  }

  getTraits(): Trait[] {
    return getTraits(this.traitIds);
  }

  isChampion(): boolean {
    return this.championWinner;
  }

  isMvp(): boolean {
    return this.mvp;
  }

  /** Pode atuar nesta role? Flex joga qualquer coisa. */
  canPlayRole(role: Role): boolean {
    if (role === "Flex" || this.role === "Flex") return true;
    return this.role === role || this.secondaryRoles.includes(role);
  }

  // --- Estatísticas (base + modificadores) -----------------------------------

  /** Valor efetivo de uma stat, já com modificadores da run, clamp 0–100. */
  getStat(key: StatKey): number {
    const base = this.baseStats[key];
    const delta = this.sumModifiers(key);
    return clamp(base + delta, 0, 100);
  }

  /** Snapshot de todas as stats efetivas. */
  getStats(): PlayerStats {
    const out = {} as PlayerStats;
    for (const key of STAT_KEYS) out[key] = this.getStat(key);
    return out;
  }

  /**
   * Overall efetivo. Combina o overall curado com um blend das sub-stats
   * e os modificadores globais da run. Fica no intervalo 0–100.
   */
  getOverall(): number {
    const statAvg = this.statAverage();
    const blended = this.baseOverall * 0.65 + statAvg * 0.35;
    const globalDelta = this.sumModifiers("overall");
    return clamp(Math.round(blended + globalDelta), 0, 100);
  }

  /**
   * Overall no contexto de uma partida: aplica penalidade por role trocada
   * (a menos que tenha Flex God) e o bônus/penalidade do mapa.
   */
  getEffectiveOverall(assignedRole: Role, map?: GameMap): number {
    let value = this.getOverall();

    const offRole =
      assignedRole !== "Flex" &&
      this.role !== "Flex" &&
      this.role !== assignedRole &&
      !this.secondaryRoles.includes(assignedRole);
    if (offRole && !this.hasTrait("flex_god")) {
      value *= OFF_ROLE_PENALTY;
    }

    if (map) {
      const mapRating = this.getMapRating(map);
      // desvio da nota neutra vira ±% no overall (mapas fortes/fracos importam)
      value *= 1 + (mapRating - DEFAULT_MAP_RATING) / 400;
    }

    return Math.round(value);
  }

  getMapRating(map: GameMap): number {
    return this.mapRatings[map.name] ?? DEFAULT_MAP_RATING;
  }

  // --- Sinergia --------------------------------------------------------------

  /**
   * Sinergia bruta entre dois jogadores (0–~20). Mesmo time e ano têm química
   * real; mesma região ajuda; um IGL (leadership alto) puxa o resto pra cima.
   */
  getSynergy(other: Player): number {
    if (other.id === this.id) return 0;
    let s = 0;
    if (other.team === this.team && other.year === this.year) s += 12;
    else if (other.team === this.team) s += 6;
    if (other.region === this.region) s += 3;
    const igl = Math.max(this.getStat("leadership"), other.getStat("leadership"));
    s += (igl - 70) / 15; // IGL forte melhora a comunicação da dupla
    return Math.max(0, s);
  }

  // --- Modificadores de run --------------------------------------------------

  addModifier(mod: StatModifier): void {
    this.modifiers.push(mod);
  }

  /** Concede um trait durante a run (recompensa). Ignora duplicatas. */
  addTrait(id: TraitId): void {
    if (!this.traitIds.includes(id)) this.traitIds.push(id);
  }

  getModifiers(): StatModifier[] {
    return [...this.modifiers];
  }

  private sumModifiers(target: StatKey | "overall"): number {
    return this.modifiers
      .filter((m) => m.stat === target)
      .reduce((acc, m) => acc + m.amount, 0);
  }

  private statAverage(): number {
    const sum = STAT_KEYS.reduce((acc, k) => acc + this.getStat(k), 0);
    return sum / STAT_KEYS.length;
  }

  /** Clona o jogador com o estado atual (útil para times inimigos/imutabilidade). */
  clone(): Player {
    const copy = new Player({
      id: this.id,
      name: this.name,
      team: this.team,
      year: this.year,
      role: this.role,
      secondaryRoles: this.secondaryRoles,
      region: this.region,
      overall: this.baseOverall,
      stats: this.baseStats,
      mapRatings: this.mapRatings,
      traits: this.traitIds,
      championWinner: this.championWinner,
      mvp: this.mvp,
    });
    copy.modifiers = this.modifiers.map((m) => ({ ...m }));
    return copy;
  }
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}
