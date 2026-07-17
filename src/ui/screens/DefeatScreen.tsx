import { motion } from "framer-motion";
import { useRun } from "@/state";

export function DefeatScreen() {
  const run = useRun((s) => s.run);
  const backToMenu = useRun((s) => s.backToMenu);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="mb-2 text-6xl">💀</div>
        <p className="display text-sm tracking-[0.3em] text-riot-red">FIM DA RUN</p>
        <h1 className="display text-6xl font-bold text-ink-100">ELIMINADO</h1>
        {run && (
          <p className="mt-3 text-ink-500">
            Você chegou à fase {run.stage} no {run.difficulty.label} com {run.wins}{" "}
            vitórias
            {run.isEndless ? ` · Endless nível ${run.endlessLevel}` : ""}.
          </p>
        )}
      </motion.div>

      <button className="btn-primary mt-10 px-10 py-4" onClick={backToMenu}>
        Voltar ao Menu
      </button>
    </div>
  );
}
