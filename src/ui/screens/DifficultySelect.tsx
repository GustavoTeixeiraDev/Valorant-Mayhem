import { useRun } from "@/state";
import { DIFFICULTY_LIST } from "@/engine";
import { GlassPanel } from "../components";

export function DifficultySelect() {
  const startRun = useRun((s) => s.startRun);
  const backToMenu = useRun((s) => s.backToMenu);

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <button onClick={backToMenu} className="mb-6 text-sm text-ink-500 hover:text-ink-100">
        ← Menu
      </button>
      <h2 className="display mb-2 text-4xl font-bold">Selecione a Dificuldade</h2>
      <p className="mb-8 text-ink-500">
        A dificuldade altera força inimiga, rerolls, recompensas, escala de boss e
        frequência de eventos.
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        {DIFFICULTY_LIST.map((d, i) => (
          <GlassPanel key={d.id} delay={i * 0.06} className="p-6">
            <div className="flex items-baseline justify-between">
              <h3 className="display text-2xl font-bold text-ink-100">{d.label}</h3>
              <span className="font-mono text-xs text-ink-500">{d.stages} fases</span>
            </div>
            <p className="mt-1 text-sm text-ink-500">{d.blurb}</p>

            <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-ink-300">
              <Line label="Força inimiga" value={`${Math.round(d.enemyPowerMult * 100)}%`} />
              <Line label="Rerolls" value={d.draftRerolls} />
              <Line label="Créditos iniciais" value={d.startingCredits} />
              <Line label="Recompensas" value={`${Math.round(d.rewardMult * 100)}%`} />
              <Line label="Escala do boss" value={`${Math.round(d.bossPowerMult * 100)}%`} />
              <Line label="Chance de evento" value={`${Math.round(d.eventChance * 100)}%`} />
            </div>

            <button
              onClick={() => startRun(d.id)}
              className="btn-primary mt-6 w-full"
            >
              Jogar {d.label}
            </button>
          </GlassPanel>
        ))}
      </div>
    </div>
  );
}

function Line({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex justify-between border-b border-white/5 py-1">
      <span className="text-ink-500">{label}</span>
      <span className="font-mono text-ink-100">{value}</span>
    </div>
  );
}
