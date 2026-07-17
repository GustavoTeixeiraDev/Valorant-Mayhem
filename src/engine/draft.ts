// ============================================================================
// engine/draft.ts
// Draft com SELEÇÃO LIVRE de posição. A cada rodada, sorteia 3 times de
// Champions; o jogador vê todos os jogadores do time e escolhe qual posição
// aberta preencher com qual jogador. O sorteio garante cobertura das posições
// que ainda faltam (nunca deixa a run num beco sem saída).
// ============================================================================

import { PlayerData, Role, ROLES } from "@/domain";
import { ChampionTeam, CHAMPION_TEAMS, playerCanCoverRole } from "@/data";
import { RNG } from "./rng";

/** Roles ainda abertas, dado o conjunto de roles já preenchidas. */
export function openRolesOf(filled: Role[]): Role[] {
  return ROLES.filter((r) => !filled.includes(r));
}

function unusedPlayers(team: ChampionTeam, used: Set<string>): PlayerData[] {
  return team.players.filter((p) => !used.has(p.id));
}

/** O time tem algum jogador não-usado capaz de cobrir a role? */
function teamCoversRole(team: ChampionTeam, role: Role, used: Set<string>): boolean {
  return unusedPlayers(team, used).some((p) => playerCanCoverRole(p, role));
}

/**
 * Sorteia 3 times para a rodada de draft. Prioriza (greedy) times que cobrem as
 * posições ainda abertas, garantindo que o jogador sempre consiga progredir.
 */
export function rollTeams(
  used: Set<string>,
  openRoles: Role[],
  rng: RNG
): ChampionTeam[] {
  const pool = CHAMPION_TEAMS.filter((t) =>
    unusedPlayers(t, used).some((p) =>
      openRoles.some((r) => playerCanCoverRole(p, r))
    )
  );
  const shuffled = rng.shuffle(pool);
  const selected: ChampionTeam[] = [];
  const uncovered = new Set(openRoles);

  // 1ª passada: cobre o máximo de posições abertas possível.
  for (const team of shuffled) {
    if (selected.length >= 3) break;
    const helps = [...uncovered].some((r) => teamCoversRole(team, r, used));
    if (helps) {
      selected.push(team);
      for (const r of [...uncovered]) {
        if (teamCoversRole(team, r, used)) uncovered.delete(r);
      }
    }
  }

  // 2ª passada: completa até 3 com quaisquer times elegíveis restantes.
  for (const team of shuffled) {
    if (selected.length >= 3) break;
    if (!selected.includes(team)) selected.push(team);
  }

  return selected.slice(0, 3);
}

/** Todos os jogadores não-usados de um time (mostrados no draft). */
export function teamRoster(team: ChampionTeam, used: Set<string>): PlayerData[] {
  return unusedPlayers(team, used);
}

/** Roles abertas que um jogador consegue cobrir. */
export function assignableRoles(p: PlayerData, openRoles: Role[]): Role[] {
  return openRoles.filter((r) => playerCanCoverRole(p, r));
}

/**
 * Decide em qual posição o jogador entra:
 * 1) a posição preferida (se aberta e coberta pelo jogador),
 * 2) a role nativa (se aberta),
 * 3) a primeira role aberta que ele cobre.
 */
export function resolveDraftRole(
  p: PlayerData,
  openRoles: Role[],
  preferred: Role | null
): Role | null {
  if (preferred && openRoles.includes(preferred) && playerCanCoverRole(p, preferred)) {
    return preferred;
  }
  if (openRoles.includes(p.role)) return p.role;
  return assignableRoles(p, openRoles)[0] ?? null;
}

export function isRosterComplete(filled: Role[]): boolean {
  return ROLES.every((r) => filled.includes(r));
}
