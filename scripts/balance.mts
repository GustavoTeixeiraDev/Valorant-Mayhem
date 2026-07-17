// Teste de balanceamento: mede overalls do boss e taxa de vitória no Rookie,
// com e sem uso da loja. Roda: npx vite-node scripts/balance.mts
import { useRun } from "@/state";
import { openRolesOf, teamRoster, resolveDraftRole } from "@/engine";
import { RNG, generateBoss, generateEnemy, simulateMatch, DIFFICULTIES } from "@/engine";
import { MAPS } from "@/data";
import type { Team } from "@/domain";

const S = useRun.getState;

function openRolesNow() {
  const filled = S().run!.roster.getSlots().filter((s) => s.player).map((s) => s.role);
  return openRolesOf(filled);
}

function buildRoster(difficulty: "Rookie" | "Veteran" | "Champion" | "Nightmare", seed: number) {
  S().backToMenu();
  S().startRun(difficulty, seed);
  let guard = 0;
  while (S().phase === "draft" && guard++ < 50) {
    const { draft } = S();
    const team = draft.teams!.find((t) =>
      teamRoster(t, S().run!.usedPlayerIds).some((p) => resolveDraftRole(p, openRolesNow(), null))
    )!;
    S().selectDraftTeam(team.id);
    const p = teamRoster(team, S().run!.usedPlayerIds).find(
      (pl) => resolveDraftRole(pl, openRolesNow(), null) !== null
    )!;
    S().draftPlayer(p.id);
  }
  return S().run!;
}

function bossWinRate(roster: Team, difficulty: keyof typeof DIFFICULTIES, samples: number): number {
  const cfg = DIFFICULTIES[difficulty];
  let wins = 0;
  for (let i = 0; i < samples; i++) {
    const rng = new RNG(1000 + i * 7);
    const boss = generateBoss(cfg.stages, cfg, rng);
    const map = MAPS[i % MAPS.length];
    const res = simulateMatch(roster, boss, {
      map, stage: cfg.stages, totalStages: cfg.stages, isBoss: true, isEndless: false,
    }, 5000 + i);
    if (res.win) wins++;
  }
  return Math.round((wins / samples) * 100);
}

function stageWinRate(roster: Team, difficulty: keyof typeof DIFFICULTIES, stage: number, samples: number): number {
  const cfg = DIFFICULTIES[difficulty];
  let wins = 0;
  for (let i = 0; i < samples; i++) {
    const rng = new RNG(2000 + i * 11 + stage);
    const enemy = generateEnemy(stage, cfg, rng);
    const map = MAPS[i % MAPS.length];
    const res = simulateMatch(roster, enemy, {
      map, stage, totalStages: cfg.stages, isBoss: false, isEndless: false,
    }, 6000 + i);
    if (res.win) wins++;
  }
  return Math.round((wins / samples) * 100);
}

console.log("=== BALANCE ===\n");

// Overalls do boss por dificuldade
for (const d of ["Rookie", "Veteran", "Champion", "Nightmare"] as const) {
  const cfg = DIFFICULTIES[d];
  const boss = generateBoss(cfg.stages, cfg, new RNG(42));
  const overalls = boss.getPlayers().map((p) => p.getOverall());
  console.log(`Boss ${d.padEnd(10)} overalls=[${overalls.join(",")}] média=${boss.getAverageOverall()}`);
}

// Rookie: roster base, taxas de vitória por fase e boss
console.log("\n-- Rookie --");
const run = buildRoster("Rookie", 20260717);
console.log(`Roster base: overall médio ${run.roster.getAverageOverall()}, sinergia ${run.roster.calculateSynergy()}, champions ${run.roster.championCount()}`);
for (const st of [1, 3, 6]) {
  console.log(`  Fase ${st}: ${stageWinRate(run.roster, "Rookie", st, 60)}% vitória`);
}
console.log(`  BOSS (roster base): ${bossWinRate(run.roster, "Rookie", 60)}% vitória`);

// Aplica upgrades da loja (simula o jogador gastando créditos)
for (const p of run.roster.getPlayers()) {
  p.addModifier({ id: `shop-ov-${p.id}`, source: "Loja", stat: "overall", amount: 4 });
}
console.log(`\n  Após loja (+4 overall em todos): overall médio ${run.roster.getAverageOverall()}`);
console.log(`  BOSS (roster com loja): ${bossWinRate(run.roster, "Rookie", 60)}% vitória`);

console.log("\n=== BALANCE OK ===");
