// ============================================================================
// domain/Team.ts
// Model de time. Um roster é um conjunto de slots (role -> Player).
// Expõe química, médias e checagens de "core" campeão.
// ============================================================================

import { Player } from "./Player";
import { Role, ROLES, StatKey, TraitId } from "./types";

export interface RosterSlot {
  role: Role;
  player: Player | null;
}

export class Team {
  readonly name: string;
  private slots: RosterSlot[];

  constructor(name: string, slots?: RosterSlot[]) {
    this.name = name;
    this.slots = slots ?? ROLES.map((role) => ({ role, player: null }));
  }

  /** Cria um time completo a partir de jogadores já atribuídos a roles. */
  static fromAssignments(
    name: string,
    assignments: { role: Role; player: Player }[]
  ): Team {
    return new Team(name, assignments.map((a) => ({ ...a })));
  }

  // --- Composição ------------------------------------------------------------

  get size(): number {
    return this.getPlayers().length;
  }

  getSlots(): RosterSlot[] {
    return this.slots;
  }

  getPlayers(): Player[] {
    return this.slots
      .map((s) => s.player)
      .filter((p): p is Player => p !== null);
  }

  getPlayerForRole(role: Role): Player | null {
    return this.slots.find((s) => s.role === role)?.player ?? null;
  }

  assign(role: Role, player: Player): void {
    const slot = this.slots.find((s) => s.role === role);
    if (slot) slot.player = player;
  }

  hasPlayer(id: string): boolean {
    return this.getPlayers().some((p) => p.id === id);
  }

  isComplete(): boolean {
    return this.slots.every((s) => s.player !== null);
  }

  // --- Agregados de stats ----------------------------------------------------

  getAverageOverall(): number {
    const players = this.getPlayers();
    if (players.length === 0) return 0;
    const sum = players.reduce(
      (acc, p) => acc + p.getEffectiveOverall(this.roleOf(p)),
      0
    );
    return Math.round(sum / players.length);
  }

  getTotalStat(key: StatKey): number {
    return this.getPlayers().reduce((acc, p) => acc + p.getStat(key), 0);
  }

  getAverageStat(key: StatKey): number {
    const players = this.getPlayers();
    if (players.length === 0) return 0;
    return Math.round(this.getTotalStat(key) / players.length);
  }

  // --- Química ---------------------------------------------------------------

  /**
   * Sinergia do time: soma das químicas par-a-par (normalizada) + bônus de
   * traits de liderança. Escala aproximada 0–100.
   */
  calculateSynergy(): number {
    const players = this.getPlayers();
    if (players.length < 2) return 0;

    let pairSum = 0;
    let pairs = 0;
    for (let i = 0; i < players.length; i++) {
      for (let j = i + 1; j < players.length; j++) {
        pairSum += players[i].getSynergy(players[j]);
        pairs++;
      }
    }
    const pairAvg = pairSum / pairs; // ~0–20

    // Bônus por core coeso (mesmo time/ano) e por liderança presente.
    let bonus = 0;
    if (this.hasChampionCore()) bonus += 8;
    if (this.hasTraitOnRoster("leader")) bonus += 6;
    if (this.dominantRegionShare() >= 0.6) bonus += 5;

    return Math.round(Math.min(100, pairAvg * 4 + bonus));
  }

  /** Um "core campeão": pelo menos 3 jogadores que venceram um Champions. */
  hasChampionCore(): boolean {
    return this.getPlayers().filter((p) => p.isChampion()).length >= 3;
  }

  championCount(): number {
    return this.getPlayers().filter((p) => p.isChampion()).length;
  }

  mvpCount(): number {
    return this.getPlayers().filter((p) => p.isMvp()).length;
  }

  hasTraitOnRoster(id: TraitId): boolean {
    return this.getPlayers().some((p) => p.hasTrait(id));
  }

  // --- Helpers internos ------------------------------------------------------

  roleOf(player: Player): Role {
    return this.slots.find((s) => s.player?.id === player.id)?.role ?? player.role;
  }

  private dominantRegionShare(): number {
    const players = this.getPlayers();
    if (players.length === 0) return 0;
    const counts = new Map<string, number>();
    for (const p of players) {
      counts.set(p.region, (counts.get(p.region) ?? 0) + 1);
    }
    const max = Math.max(...counts.values());
    return max / players.length;
  }

  clone(): Team {
    return new Team(
      this.name,
      this.slots.map((s) => ({
        role: s.role,
        player: s.player ? s.player.clone() : null,
      }))
    );
  }
}
