import { useRun } from "@/state";

function Stat({ icon, label, value }: { icon: string; label: string; value: string | number }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-lg">{icon}</span>
      <div className="leading-tight">
        <div className="font-mono text-sm font-semibold text-ink-100">{value}</div>
        <div className="text-[10px] uppercase tracking-wider text-ink-500">{label}</div>
      </div>
    </div>
  );
}

export function Hud() {
  const run = useRun((s) => s.run);
  useRun((s) => s.rev); // re-render quando stats/recursos da run mudam in-place
  if (!run) return null;

  const moralePct = Math.round((run.morale / run.maxMorale) * 100);
  const stageLabel = run.isEndless
    ? `Endless ${run.endlessLevel}`
    : `${run.stage}/${run.totalStages}`;

  return (
    <div className="glass-strong sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 rounded-none border-x-0 border-t-0 px-6 py-3">
      <div className="flex items-center gap-6">
        <div className="display text-sm font-bold text-riot-red">
          {run.difficulty.label}
        </div>
        <Stat icon="🎮" label="Fase" value={stageLabel} />
        <Stat icon="💰" label="Créditos" value={run.credits} />
        <Stat icon="🎲" label="Rerolls" value={run.rerolls} />
      </div>

      <div className="flex items-center gap-3">
        <span className="text-[10px] uppercase tracking-wider text-ink-500">Moral</span>
        <div className="h-2 w-40 overflow-hidden rounded-full bg-void-500">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${moralePct}%`,
              background:
                moralePct > 50 ? "#3ec6a4" : moralePct > 25 ? "#f7b955" : "#ff4655",
            }}
          />
        </div>
        <span className="font-mono text-xs text-ink-300">
          {run.morale}/{run.maxMorale}
        </span>
      </div>
    </div>
  );
}
