import { useRun } from "@/state";
import { GlassPanel, RosterBar } from "../components";

export function PreBattle() {
  const run = useRun((s) => s.run);
  const battle = useRun((s) => s.battle);
  const beginBattle = useRun((s) => s.beginBattle);
  const openShop = useRun((s) => s.openShop);
  useRun((s) => s.rev);

  if (!run || !battle.enemy || !battle.map) return null;
  const yourSynergy = run.roster.calculateSynergy();

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <div className="mb-6 text-center">
        <p className="display text-sm tracking-[0.3em] text-teal">
          {battle.isBoss ? "GRANDE FINAL · BOSS" : run.isEndless ? "ENDLESS" : "PRÓXIMA PARTIDA"}
        </p>
        <h2 className="display text-4xl font-bold">{battle.map.name}</h2>
        <p className="text-sm text-ink-500">{battle.map.vibe}</p>
      </div>

      <div className="grid items-center gap-4 md:grid-cols-[1fr_auto_1fr]">
        <GlassPanel className="p-5">
          <h3 className="display mb-1 text-xl font-bold text-teal">{run.roster.name}</h3>
          <p className="mb-4 text-xs text-ink-500">
            Overall {run.roster.getAverageOverall()} · Sinergia {yourSynergy} ·{" "}
            {run.roster.championCount()} champions
          </p>
          <RosterBar team={run.roster} />
        </GlassPanel>

        <div className="display text-center text-3xl font-bold text-riot-red">VS</div>

        <GlassPanel className="p-5" delay={0.1}>
          <h3 className="display mb-1 text-xl font-bold text-riot-red">
            {battle.enemy.name}
          </h3>
          <p className="mb-4 text-xs text-ink-500">
            Overall {battle.enemy.getAverageOverall()} · Sinergia{" "}
            {battle.enemy.calculateSynergy()} · {battle.enemy.championCount()} champions
          </p>
          <RosterBar team={battle.enemy} />
        </GlassPanel>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <button className="btn-ghost px-8 py-4 text-base" onClick={openShop}>
          🛒 Loja ({run.credits}💰)
        </button>
        <button className="btn-primary px-12 py-4 text-base" onClick={beginBattle}>
          ⚔️ Iniciar Partida
        </button>
      </div>
    </div>
  );
}
