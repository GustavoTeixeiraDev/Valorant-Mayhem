// Smoke test headless: dirige uma run completa pelo store (sem React) para
// validar a lógica do jogo (draft -> batalhas -> rewards -> eventos -> boss ->
// endless). Roda com: npx vite-node scripts/smoke.mts
import { useRun } from "@/state";
import { openRolesOf, teamRoster, resolveDraftRole } from "@/engine";
import { ROLES } from "@/domain";

const S = useRun.getState;
let steps = 0;
const MAX = 5000;

function log(msg: string) {
  console.log(`· ${msg}`);
}

function openRolesNow() {
  const filled = S()
    .run!.roster.getSlots()
    .filter((s) => s.player)
    .map((s) => s.role);
  return openRolesOf(filled);
}

function driveDraft() {
  while (S().phase === "draft" && steps++ < MAX) {
    const { draft, run } = S();
    if (!run || !draft.teams) throw new Error("draft sem times");
    // testa mirar a primeira posição aberta explicitamente
    const open = openRolesNow();
    S().selectTargetRole(open[0]);
    // acha um time+jogador que consiga cobrir alguma posição aberta
    let picked = false;
    for (const team of draft.teams) {
      S().selectDraftTeam(team.id);
      const players = teamRoster(team, S().run!.usedPlayerIds);
      const p = players.find((pl) => resolveDraftRole(pl, openRolesNow(), null) !== null);
      if (p) {
        S().draftPlayer(p.id);
        picked = true;
        break;
      }
    }
    if (!picked) throw new Error(`nenhum jogador cobre posições abertas (${ROLES.length})`);
  }
}

function driveRewardOrEvent() {
  const phase = S().phase;
  if (phase === "reward") {
    const { reward, run } = S();
    if (reward.awaitingPlayer) {
      const target = run!.roster.getPlayers()[0];
      S().chooseReward(reward.awaitingPlayer, target.id);
    } else {
      S().chooseReward(reward.choices[0]);
      // se virou seleção de jogador, resolve na próxima iteração
    }
  } else if (phase === "event") {
    S().resolveEvent(S().event.event!.options[0]);
  }
}

function driveBattles(label: string, stopPhases: string[]) {
  while (!stopPhases.includes(S().phase) && steps++ < MAX) {
    const phase = S().phase;
    if (phase === "preBattle") {
      const b = S().battle;
      log(`${label}: ${S().run!.roster.name} vs ${b.enemy!.name} @ ${b.map!.name}`);
      S().beginBattle();
    } else if (phase === "battle") {
      if (!S().battle.result) S().resolveBattle();
      else {
        const r = S().battle.result!;
        log(`   resultado ${r.playerScore}-${r.enemyScore} (${r.win ? "W" : "L"}) moral=${S().run!.morale}`);
        S().concludeBattle();
      }
    } else {
      driveRewardOrEvent();
    }
  }
}

// ---- Executa -------------------------------------------------------------
console.log("=== SMOKE: Valorant Champions Mayhem ===");
S().goToDifficulty();
S().startRun("Veteran", 20260717);
log(`fase inicial: ${S().phase}, rerolls=${S().run!.rerolls}`);

// reroll de teste no draft
S().rerollDraft();
driveDraft();

const roster = S().run!.roster;
console.log(`\nROSTER (${roster.size}/5):`);
for (const slot of roster.getSlots()) {
  console.log(`  ${slot.role.padEnd(11)} ${slot.player!.name} (${slot.player!.getOverall()})`);
}
console.log(`Overall médio: ${roster.getAverageOverall()} | Sinergia: ${roster.calculateSynergy()} | Champions: ${roster.championCount()} | Champion core: ${roster.hasChampionCore()}\n`);

// campanha até vitória ou derrota
driveBattles("campanha", ["victory", "defeat"]);
console.log(`\n>> Fim da campanha: ${S().phase} (vitórias=${S().run!.wins})`);

if (S().phase === "victory") {
  S().enterEndless();
  // joga ~4 níveis de endless (ou até perder)
  let endlessGuard = 0;
  while (S().phase !== "defeat" && S().run!.endlessLevel <= 4 && endlessGuard++ < 40) {
    driveBattles(`endless N${S().run!.endlessLevel}`, ["defeat"]);
    if (S().phase === "defeat") break;
  }
  console.log(`\n>> Endless alcançou nível ${S().run!.endlessLevel}, fase=${S().phase}`);
}

// ---- Cobertura direta: boss + dream teams + endless + simulação -----------
console.log("\n=== COBERTURA: boss / dream teams / endless ===");
{
  const { RNG, generateBoss, generateEndlessEnemy, buildDreamTeam, simulateMatch } =
    await import("@/engine");
  const { DIFFICULTIES } = await import("@/engine");
  const { MAPS } = await import("@/data");
  const cfg = DIFFICULTIES.Champion;
  const rng = new RNG(777);

  const boss = generateBoss(8, cfg, rng);
  console.log(`Boss: ${boss.name} overall=${boss.getAverageOverall()} champions=${boss.championCount()}`);

  for (const kind of ["all_champions", "all_mvps", "pacific", "emea", "americas", "china"] as const) {
    const dt = buildDreamTeam(kind, rng);
    console.log(`  ${dt.name.padEnd(20)} size=${dt.size} overall=${dt.getAverageOverall()}`);
  }

  const endless = generateEndlessEnemy(5, cfg, rng);
  console.log(`Endless N5: ${endless.name} overall=${endless.getAverageOverall()}`);

  const res = simulateMatch(S().run!.roster, boss, {
    map: MAPS[0], stage: 8, totalStages: 8, isBoss: true, isEndless: false,
  }, 999);
  console.log(`Sim vs boss: ${res.playerScore}-${res.enemyScore} (${res.win ? "W" : "L"})`);
}

console.log(`\n=== SMOKE OK (${steps} passos) ===`);
