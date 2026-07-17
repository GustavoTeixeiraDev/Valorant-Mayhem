import { motion } from "framer-motion";
import { useRun } from "@/state";
import { PlayerCard } from "../components";
import { viewFromPlayer } from "../viewAdapters";

export function VictoryScreen() {
  const run = useRun((s) => s.run);
  const enterEndless = useRun((s) => s.enterEndless);
  const backToMenu = useRun((s) => s.backToMenu);
  useRun((s) => s.rev);

  if (!run) return null;

  return (
    <div className="mx-auto max-w-6xl px-6 py-12 text-center">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 120 }}
      >
        <div className="mb-2 text-6xl">🏆</div>
        <p className="display text-sm tracking-[0.3em] text-gold">GRANDE FINAL</p>
        <h1 className="display text-6xl font-bold text-gold">CAMPEÃO!</h1>
        <p className="mt-3 text-ink-500">
          Seu roster conquistou o {run.difficulty.label}. Encare os dream teams no
          Endless.
        </p>
      </motion.div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {run.roster.getSlots().map(
          (slot) =>
            slot.player && (
              <PlayerCard
                key={slot.player.id}
                player={viewFromPlayer(slot.player, slot.role)}
              />
            )
        )}
      </div>

      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <button className="btn-primary px-10 py-4" onClick={enterEndless}>
          ♾️ Entrar no Endless
        </button>
        <button className="btn-ghost px-10 py-4" onClick={backToMenu}>
          Menu Principal
        </button>
      </div>
    </div>
  );
}
