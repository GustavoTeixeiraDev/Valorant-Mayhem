// ============================================================================
// data/index.ts
// Repositório: transforma seed bruto em estruturas consultáveis e hidrata
// instâncias de Player. Fonte única de acesso a dados para engine/state/ui.
// ============================================================================

import { Player, PlayerData, Region, Role, ChampionsYear } from "@/domain";
import { PLAYERS } from "./players";
import { MAPS, MAP_BY_NAME } from "./maps";

export { MAPS, MAP_BY_NAME };

// Um "time de Champions" — a unidade que o Draft apresenta ao jogador.
export interface ChampionTeam {
  id: string; // ex.: "loud-2022"
  name: string;
  year: ChampionsYear;
  region: Region;
  players: PlayerData[]; // 5 jogadores
}

const RAW_BY_ID = new Map(PLAYERS.map((p) => [p.id, p]));

/** Cria uma instância NOVA de Player (mutável por run) a partir do id do seed. */
export function hydratePlayer(id: string): Player {
  const data = RAW_BY_ID.get(id);
  if (!data) throw new Error(`Player desconhecido: ${id}`);
  return new Player(data);
}

export function getPlayerData(id: string): PlayerData {
  const data = RAW_BY_ID.get(id);
  if (!data) throw new Error(`Player desconhecido: ${id}`);
  return data;
}

export function allPlayerData(): PlayerData[] {
  return PLAYERS;
}

// Agrupa o seed em times (team + year).
function buildTeams(): ChampionTeam[] {
  const groups = new Map<string, ChampionTeam>();
  for (const p of PLAYERS) {
    const id = `${slug(p.team)}-${p.year}`;
    let group = groups.get(id);
    if (!group) {
      group = {
        id,
        name: p.team,
        year: p.year,
        region: p.region,
        players: [],
      };
      groups.set(id, group);
    }
    group.players.push(p);
  }
  return [...groups.values()];
}

export const CHAMPION_TEAMS: ChampionTeam[] = buildTeams();

export const TEAM_BY_ID = new Map(CHAMPION_TEAMS.map((t) => [t.id, t]));

/** Times que têm ao menos um jogador capaz de cobrir a role pedida. */
export function teamsCoveringRole(role: Role): ChampionTeam[] {
  if (role === "Flex") return CHAMPION_TEAMS;
  return CHAMPION_TEAMS.filter((t) =>
    t.players.some((p) => canCover(p, role))
  );
}

/** Jogadores de um time aptos a uma role (respeita Flex e roles secundárias). */
export function teamPlayersForRole(
  team: ChampionTeam,
  role: Role
): PlayerData[] {
  if (role === "Flex") return team.players;
  return team.players.filter((p) => canCover(p, role));
}

/** Um jogador pode cobrir uma role? (Flex joga qualquer coisa.) */
export function playerCanCoverRole(p: PlayerData, role: Role): boolean {
  return canCover(p, role);
}

function canCover(p: PlayerData, role: Role): boolean {
  if (role === "Flex" || p.role === "Flex") return true;
  return p.role === role || (p.secondaryRoles?.includes(role) ?? false);
}

function slug(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
