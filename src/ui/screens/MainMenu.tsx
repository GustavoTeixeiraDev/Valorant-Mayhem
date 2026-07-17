import { motion } from "framer-motion";
import { useRun } from "@/state";

export function MainMenu() {
  const goToDifficulty = useRun((s) => s.goToDifficulty);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <p className="display mb-3 text-sm tracking-[0.4em] text-teal">
          ROGUELIKE ROSTER BUILDER
        </p>
        <h1 className="display text-6xl font-bold leading-none sm:text-8xl">
          <span className="text-ink-100">VALORANT</span>
          <br />
          <span className="text-riot-red">CHAMPIONS</span>{" "}
          <span className="text-ink-100">MAYHEM</span>
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-ink-500">
          Monte um time apenas com jogadores que disputaram o Valorant Champions.
          Draft, batalhe, evolua o roster e sobreviva até o Endless dos dream teams.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="mt-12 flex flex-col items-center gap-4"
      >
        <button className="btn-primary px-12 py-4 text-base" onClick={goToDifficulty}>
          ▶ Nova Run
        </button>
        <p className="text-xs text-ink-700">
          v0.1 · protótipo jogável · dados de Champions curados
        </p>
      </motion.div>
    </div>
  );
}
