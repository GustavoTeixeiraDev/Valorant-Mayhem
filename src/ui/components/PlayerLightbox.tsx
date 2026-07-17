import { createContext, useCallback, useContext, useState, ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { STAT_KEYS } from "@/domain";
import { PlayerView } from "../viewAdapters";
import { ROLE_META, ROLE_HEX, overallColor } from "../theme";
import { avatarDataUri, hasRealImage, poseSrc } from "../playerImage";
import { StatBar } from "./StatBar";
import { TraitChip } from "./TraitChip";

interface LightboxCtx {
  open: (view: PlayerView) => void;
}

const Ctx = createContext<LightboxCtx>({ open: () => {} });

export function useLightbox(): LightboxCtx {
  return useContext(Ctx);
}

export function LightboxProvider({ children }: { children: ReactNode }) {
  const [player, setPlayer] = useState<PlayerView | null>(null);
  const open = useCallback((view: PlayerView) => setPlayer(view), []);
  const close = useCallback(() => setPlayer(null), []);

  return (
    <Ctx.Provider value={{ open }}>
      {children}
      <AnimatePresence>
        {player && <Lightbox player={player} onClose={close} />}
      </AnimatePresence>
    </Ctx.Provider>
  );
}

function Lightbox({ player, onClose }: { player: PlayerView; onClose: () => void }) {
  const role = ROLE_META[player.assignedRole];
  const heroSrc = hasRealImage(player.id)
    ? poseSrc(player.id)
    : avatarDataUri(player.name, player.assignedRole, "hero");

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="glass-strong relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl md:flex-row"
        initial={{ scale: 0.85, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ type: "spring", stiffness: 220, damping: 24 }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/40 text-lg text-ink-100 hover:bg-riot-red"
          aria-label="Fechar"
        >
          ✕
        </button>

        {/* imagem grande (pose) */}
        <div
          className="relative flex min-h-[280px] flex-1 items-end justify-center overflow-hidden md:min-h-0"
          style={{ background: `linear-gradient(160deg, ${ROLE_HEX[player.assignedRole]}22, #0a0e14)` }}
        >
          <img
            src={heroSrc}
            alt={player.name}
            className="h-full max-h-[86vh] w-full object-contain"
          />
          <div className="absolute left-4 top-4 flex flex-wrap gap-1">
            {player.champion && (
              <span className="rounded bg-gold/20 px-2 py-0.5 text-xs font-semibold text-gold">
                🏆 Champion
              </span>
            )}
            {player.mvp && (
              <span className="rounded bg-riot-red/20 px-2 py-0.5 text-xs font-semibold text-riot-red">
                ⭐ MVP
              </span>
            )}
          </div>
        </div>

        {/* painel de info */}
        <div className="flex w-full flex-col gap-3 overflow-y-auto p-6 md:w-80">
          <div>
            <div className={`text-sm ${role.color}`}>
              {role.icon} {player.assignedRole}
            </div>
            <h2 className="display text-3xl font-bold">{player.name}</h2>
            <p className="text-sm text-ink-500">
              {player.team} · {player.year}
            </p>
          </div>

          <div className="flex items-baseline gap-2">
            <span className={`display text-5xl font-bold ${overallColor(player.overall)}`}>
              {player.overall}
            </span>
            <span className="text-xs uppercase tracking-wider text-ink-500">overall</span>
          </div>

          <div className="space-y-1.5">
            {STAT_KEYS.map((k) => (
              <StatBar key={k} label={k} value={player.stats[k]} accent={ROLE_HEX[player.assignedRole]} />
            ))}
          </div>

          {player.traits.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-1">
              {player.traits.map((t) => (
                <TraitChip key={t} id={t} small />
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
