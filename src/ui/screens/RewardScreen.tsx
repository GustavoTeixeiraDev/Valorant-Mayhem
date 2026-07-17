import { useRun } from "@/state";
import { GlassPanel, RosterBar } from "../components";

export function RewardScreen() {
  const run = useRun((s) => s.run);
  const reward = useRun((s) => s.reward);
  const chooseReward = useRun((s) => s.chooseReward);
  const openShop = useRun((s) => s.openShop);
  useRun((s) => s.rev);

  if (!run) return null;

  // Etapa 2: escolher o jogador-alvo de uma reward de scope "player".
  if (reward.awaitingPlayer) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-12 text-center">
        <h2 className="display text-3xl font-bold">Escolha o jogador</h2>
        <p className="mb-8 text-ink-500">
          Aplicar <span className="text-teal">{reward.awaitingPlayer.title}</span> em
          quem?
        </p>
        <RosterBar
          team={run.roster}
          onPick={(playerId) => chooseReward(reward.awaitingPlayer!, playerId)}
        />
        <p className="mt-4 text-xs text-ink-700">Clique num jogador do roster.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <div className="mb-8 text-center">
        <p className="display text-sm tracking-[0.3em] text-teal">RECOMPENSA</p>
        <h2 className="display text-4xl font-bold">Escolha uma recompensa</h2>
        <div className="mt-4 flex items-center justify-center gap-3">
          <button className="btn-ghost px-6 py-2 text-sm" onClick={openShop}>
            🛒 Abrir Loja ({run.credits}💰)
          </button>
        </div>
        <p className="mt-2 text-xs text-ink-700">
          Gaste na loja antes de pegar a recompensa e voltar.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {reward.choices.map((r, i) => (
          <GlassPanel key={r.id} delay={i * 0.06} className="flex flex-col p-6">
            <div className="mb-2 text-4xl">{r.icon}</div>
            <h3 className="display text-xl font-bold">{r.title}</h3>
            <p className="mt-1 flex-1 text-sm text-ink-500">{r.description}</p>
            <span className="mt-3 text-[10px] uppercase tracking-wider text-ink-700">
              {r.scope === "player" ? "Alvo: 1 jogador" : "Alvo: time todo"}
            </span>
            <button onClick={() => chooseReward(r)} className="btn-primary mt-4 w-full">
              Escolher
            </button>
          </GlassPanel>
        ))}
      </div>
    </div>
  );
}
