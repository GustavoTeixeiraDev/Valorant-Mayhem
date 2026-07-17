// Adaptadores: normalizam PlayerData (draft) e Player (roster) numa mesma view.
import { Player, PlayerData, PlayerStats, Role, TraitId } from "@/domain";

export interface PlayerView {
  id: string;
  name: string;
  team: string;
  year: number;
  nativeRole: Role;
  assignedRole: Role; // role no roster (pode diferir da nativa)
  overall: number;
  stats: PlayerStats;
  traits: TraitId[];
  champion: boolean;
  mvp: boolean;
}

export function viewFromData(p: PlayerData, assignedRole?: Role): PlayerView {
  return {
    id: p.id,
    name: p.name,
    team: p.team,
    year: p.year,
    nativeRole: p.role,
    assignedRole: assignedRole ?? p.role,
    overall: p.overall,
    stats: p.stats,
    traits: p.traits,
    champion: p.championWinner,
    mvp: p.mvp,
  };
}

export function viewFromPlayer(p: Player, assignedRole: Role): PlayerView {
  return {
    id: p.id,
    name: p.name,
    team: p.team,
    year: p.year,
    nativeRole: p.role,
    assignedRole,
    overall: p.getOverall(),
    stats: p.getStats(),
    traits: p.getTraitIds(),
    champion: p.isChampion(),
    mvp: p.isMvp(),
  };
}
