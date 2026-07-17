import { motion } from "framer-motion";
import { STAT_KEYS } from "@/domain";
import { PlayerView } from "../viewAdapters";
import { ROLE_META, ROLE_HEX, overallColor } from "../theme";
import { TraitChip } from "./TraitChip";
import { PlayerPortrait } from "./PlayerPortrait";
import { useLightbox } from "./PlayerLightbox";

interface Props {
  player: PlayerView;
  onClick?: () => void;
  selected?: boolean;
  disabled?: boolean;
  compact?: boolean;
}

// As 3 melhores stats do jogador, para o card não virar uma planilha.
function topStats(p: PlayerView) {
  return STAT_KEYS.map((k) => ({ k, v: p.stats[k] }))
    .sort((a, b) => b.v - a.v)
    .slice(0, 3);
}

export function PlayerCard({ player, onClick, selected, disabled, compact }: Props) {
  const role = ROLE_META[player.assignedRole];
  const { open } = useLightbox();
  const offRole =
    player.assignedRole !== player.nativeRole &&
    player.nativeRole !== "Flex" &&
    player.assignedRole !== "Flex";

  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      whileHover={onClick && !disabled ? { y: -4 } : undefined}
      whileTap={onClick && !disabled ? { scale: 0.98 } : undefined}
      className={`group relative w-full overflow-hidden rounded-lg border text-left transition-colors
        ${selected ? "border-riot-red shadow-glow" : "border-white/8 hover:border-white/25"}
        ${disabled ? "cursor-not-allowed opacity-40" : ""}
        glass ${compact ? "p-3" : "p-4"}`}
      style={{ boxShadow: selected ? undefined : "none" }}
    >
      {/* faixa lateral com a cor da role */}
      <span
        className="absolute left-0 top-0 h-full w-1"
        style={{ background: ROLE_HEX[player.assignedRole] }}
      />

      <div className="flex items-start justify-between gap-2 pl-2">
        <div className="flex min-w-0 items-center gap-3">
          <PlayerPortrait
            id={player.id}
            name={player.name}
            role={player.assignedRole}
            size={compact ? 40 : 52}
            onClick={(e) => {
              e.stopPropagation();
              open(player);
            }}
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className={`text-sm ${role.color}`}>{role.icon}</span>
              <h3 className="display truncate text-lg font-bold text-ink-100">
                {player.name}
              </h3>
            </div>
            <p className="truncate text-xs text-ink-500">
              {player.team} · {player.year}
              {offRole && (
                <span className="ml-1 text-role-duelist">· off-role</span>
              )}
            </p>
          </div>
        </div>
        <div className="text-right">
          <div className={`display text-3xl font-bold leading-none ${overallColor(player.overall)}`}>
            {player.overall}
          </div>
          <div className="text-[10px] uppercase tracking-wider text-ink-500">
            overall
          </div>
        </div>
      </div>

      {/* badges */}
      <div className="mt-2 flex flex-wrap gap-1 pl-2">
        {player.champion && (
          <span className="rounded bg-gold/15 px-1.5 py-0.5 text-[10px] font-semibold text-gold">
            🏆 Champion
          </span>
        )}
        {player.mvp && (
          <span className="rounded bg-riot-red/15 px-1.5 py-0.5 text-[10px] font-semibold text-riot-red">
            ⭐ MVP
          </span>
        )}
      </div>

      {!compact && (
        <>
          <div className="mt-3 space-y-1 pl-2">
            {topStats(player).map(({ k, v }) => (
              <div key={k} className="flex items-center gap-2">
                <span className="w-20 text-[10px] uppercase tracking-wide text-ink-500">
                  {k}
                </span>
                <div className="h-1 flex-1 overflow-hidden rounded-full bg-void-500">
                  <div
                    className="h-full rounded-full bg-teal"
                    style={{ width: `${v}%` }}
                  />
                </div>
                <span className="w-6 text-right font-mono text-[10px] text-ink-300">
                  {v}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap gap-1 pl-2">
            {player.traits.map((t) => (
              <TraitChip key={t} id={t} small />
            ))}
          </div>
        </>
      )}
    </motion.button>
  );
}
