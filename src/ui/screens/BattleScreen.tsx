import { useEffect } from "react";
import { motion } from "framer-motion";
import { useRun } from "@/state";
import { TeamPower } from "@/engine";
import { GlassPanel } from "../components";

function PowerBreakdown({ power, accent }: { power: TeamPower; accent: string }) {
  return (
    <div className="space-y-1">
      {power.lines.map((l) => (
        <div key={l.label} className="flex justify-between text-xs">
          <span className="text-ink-500">{l.label}</span>
          <span
            className="font-mono"
            style={{ color: l.value >= 0 ? accent : "#ff4655" }}
          >
            {l.value >= 0 ? "+" : ""}
            {l.value}
          </span>
        </div>
      ))}
      <div className="mt-2 flex justify-between border-t border-white/10 pt-2 text-sm">
        <span className="display font-bold">PODER</span>
        <span className="font-mono font-bold" style={{ color: accent }}>
          {Math.round(power.total)}
        </span>
      </div>
    </div>
  );
}

export function BattleScreen() {
  const run = useRun((s) => s.run);
  const battle = useRun((s) => s.battle);
  const resolveBattle = useRun((s) => s.resolveBattle);
  const concludeBattle = useRun((s) => s.concludeBattle);
  useRun((s) => s.rev);

  // Calcula o resultado uma única vez ao entrar na batalha.
  useEffect(() => {
    if (battle.enemy && !battle.result) resolveBattle();
  }, [battle.enemy, battle.result, resolveBattle]);

  if (!run || !battle.enemy || !battle.map) return null;
  const result = battle.result;

  if (!result) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <motion.div
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ repeat: Infinity, duration: 1.2 }}
          className="display text-2xl text-teal"
        >
          Simulando partida…
        </motion.div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="mb-8 text-center"
      >
        <p className="display text-sm tracking-[0.3em] text-ink-500">
          {battle.map.name} · RESULTADO
        </p>
        <div className="display mt-2 flex items-center justify-center gap-6 text-6xl font-bold">
          <span className={result.win ? "text-teal" : "text-ink-500"}>
            {result.playerScore}
          </span>
          <span className="text-ink-700">:</span>
          <span className={!result.win ? "text-riot-red" : "text-ink-500"}>
            {result.enemyScore}
          </span>
        </div>
        <p
          className={`display mt-2 text-2xl font-bold ${
            result.win ? "text-teal" : "text-riot-red"
          }`}
        >
          {result.win ? "VITÓRIA" : "DERROTA"}
        </p>
      </motion.div>

      <div className="grid gap-4 md:grid-cols-2">
        <GlassPanel className="p-5">
          <h3 className="display mb-3 text-lg font-bold text-teal">{run.roster.name}</h3>
          <PowerBreakdown power={result.playerPower} accent="#0fd9c1" />
        </GlassPanel>
        <GlassPanel className="p-5" delay={0.08}>
          <h3 className="display mb-3 text-lg font-bold text-riot-red">
            {battle.enemy.name}
          </h3>
          <PowerBreakdown power={result.enemyPower} accent="#f7b955" />
        </GlassPanel>
      </div>

      <GlassPanel className="mt-4 p-5" delay={0.16}>
        <h4 className="mb-2 text-xs uppercase tracking-wider text-ink-500">
          Narrativa da partida
        </h4>
        <div className="space-y-1 font-mono text-sm text-ink-300">
          {result.log.map((line, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + i * 0.08 }}
            >
              {line}
            </motion.div>
          ))}
        </div>
      </GlassPanel>

      <div className="mt-8 text-center">
        <button className="btn-primary px-12 py-4 text-base" onClick={concludeBattle}>
          {result.win
            ? "Continuar →"
            : run.morale > 0
              ? "🔁 Tentar Novamente"
              : "Ver Derrota"}
        </button>
        {!result.win && run.morale > 0 && (
          <p className="mt-2 text-xs text-ink-500">
            Moral restante: {run.morale}/{run.maxMorale}
          </p>
        )}
      </div>
    </div>
  );
}
