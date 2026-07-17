// ============================================================================
// engine/enemyGenerator.ts
// Gera times inimigos escalados por dificuldade e fase. No Endless, monta
// "dream teams" (All Champions, All MVPs, dream teams regionais).
// ============================================================================

import { Team, Role, ROLES, Region } from "@/domain";
import { CHAMPION_TEAMS, allPlayerData, hydratePlayer } from "@/data";
import { DifficultyConfig } from "./difficulty";
import { RNG } from "./rng";

// Aplica um modificador global de overall ao time inteiro (escala de poder).
function scaleTeam(team: Team, overallDelta: number, source: string): Team {
  for (const p of team.getPlayers()) {
    p.addModifier({
      id: `scale-${p.id}`,
      source,
      stat: "overall",
      amount: overallDelta,
    });
  }
  return team;
}

// Constrói um Team a partir de um time real de Champions (5 jogadores em roles).
function teamFromChampionTeam(teamId: string): Team {
  const src = CHAMPION_TEAMS.find((t) => t.id === teamId);
  if (!src) throw new Error(`Time desconhecido: ${teamId}`);
  const team = new Team(`${src.name} ${src.year}`);
  // Atribui cada jogador à sua role nativa; roles vazias recebem um flex.
  const remaining = [...src.players];
  for (const role of ROLES) {
    const idx = remaining.findIndex(
      (p) => p.role === role || (role === "Flex" && p.role === "Flex")
    );
    if (idx >= 0) {
      team.assign(role, hydratePlayer(remaining[idx].id));
      remaining.splice(idx, 1);
    }
  }
  // Sobras preenchem quaisquer slots ainda vazios (cobre times sem Flex nativo).
  for (const role of ROLES) {
    if (!team.getPlayerForRole(role) && remaining.length) {
      team.assign(role, hydratePlayer(remaining.shift()!.id));
    }
  }
  return team;
}

/** Inimigo padrão de uma fase: um time real escalado pela dificuldade/fase. */
export function generateEnemy(
  stage: number,
  cfg: DifficultyConfig,
  rng: RNG
): Team {
  const src = rng.pick(CHAMPION_TEAMS);
  const team = teamFromChampionTeam(src.id);
  // Escala suave por fase; magnitude bem menor para não saturar em 100.
  const stageScale = (stage - 1) * 1.1;
  const delta = Math.round((cfg.enemyPowerMult - 1) * 30 + stageScale);
  return scaleTeam(team, delta, `Escala ${cfg.label} · Fase ${stage}`);
}

/**
 * Boss da grande final: dream team dos campeões, forte mas VENCÍVEL.
 * No Rookie o delta é pequeno (~+6) para não empurrar todo mundo a overall 100.
 */
export function generateBoss(
  _stage: number,
  cfg: DifficultyConfig,
  rng: RNG
): Team {
  const team = buildDreamTeam("all_champions", rng);
  // Centrado em 1.25: abaixo disso o boss ENFRAQUECE (Rookie ~80, vencível);
  // acima, o all-stars fica no poder total (Champion/Nightmare).
  const delta = Math.round((cfg.bossPowerMult - 1.25) * 45);
  return scaleTeam(team, delta, `BOSS ${cfg.label}`);
}

// ---------------------------------------------------------------------------
// Dream teams do Endless.
// ---------------------------------------------------------------------------

export type DreamTeamKind =
  | "all_champions"
  | "all_mvps"
  | "pacific"
  | "emea"
  | "americas"
  | "china";

const DREAM_TEAM_LABEL: Record<DreamTeamKind, string> = {
  all_champions: "All Champions",
  all_mvps: "All MVPs",
  pacific: "Pacific Dream Team",
  emea: "EMEA Dream Team",
  americas: "Americas Dream Team",
  china: "China Dream Team",
};

const REGION_OF: Partial<Record<DreamTeamKind, Region>> = {
  pacific: "Pacific",
  emea: "EMEA",
  americas: "Americas",
  china: "China",
};

/** Monta o melhor jogador por role dentro de um filtro (campeões, mvps, região). */
export function buildDreamTeam(kind: DreamTeamKind, rng: RNG): Team {
  const pool = allPlayerData().filter((p) => {
    if (kind === "all_champions") return p.championWinner;
    if (kind === "all_mvps") return p.mvp;
    const region = REGION_OF[kind];
    return region ? p.region === region : true;
  });

  const team = new Team(DREAM_TEAM_LABEL[kind]);
  const fallback = allPlayerData(); // pool geral para completar slots vazios

  for (const role of ROLES) {
    let candidates = pool
      .filter((p) => canCover(p, role) && !team.hasPlayer(p.id))
      .sort((a, b) => b.overall - a.overall);

    // Se o filtro (ex.: poucos MVPs) não cobre a role, completa do pool geral.
    if (candidates.length === 0) {
      candidates = fallback
        .filter((p) => canCover(p, role) && !team.hasPlayer(p.id))
        .sort((a, b) => b.overall - a.overall);
    }

    if (candidates.length) {
      // pega entre os 2 melhores para variar levemente entre runs
      const chosen = rng.pick(candidates.slice(0, 2));
      team.assign(role, hydratePlayer(chosen.id));
    }
  }
  return team;
}

/** Inimigo do Endless: dream team + escala crescente por nível de endless. */
export function generateEndlessEnemy(
  endlessLevel: number,
  cfg: DifficultyConfig,
  rng: RNG
): Team {
  const kinds: DreamTeamKind[] = [
    "all_champions",
    "all_mvps",
    "pacific",
    "emea",
    "americas",
    "china",
  ];
  const kind = kinds[(endlessLevel - 1) % kinds.length];
  const team = buildDreamTeam(kind, rng);
  // Endless começa vencível e escala até ficar brutal nos níveis altos.
  const delta = Math.round(4 + endlessLevel * 3 + (cfg.enemyPowerMult - 1) * 25);
  return scaleTeam(team, delta, `Endless N${endlessLevel}`);
}

function canCover(p: { role: Role; secondaryRoles?: Role[] }, role: Role): boolean {
  if (role === "Flex" || p.role === "Flex") return true;
  return p.role === role || (p.secondaryRoles?.includes(role) ?? false);
}
