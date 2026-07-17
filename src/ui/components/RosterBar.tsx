import { Team, ROLES } from "@/domain";
import { ROLE_META, ROLE_HEX } from "../theme";
import { PlayerPortrait } from "./PlayerPortrait";
import { useLightbox } from "./PlayerLightbox";
import { viewFromPlayer } from "../viewAdapters";

// Tira estreita mostrando os 5 slots do roster (preenchidos ou vazios).
export function RosterBar({
  team,
  onPick,
  highlightRole,
}: {
  team: Team;
  onPick?: (playerId: string) => void;
  highlightRole?: string;
}) {
  const { open } = useLightbox();
  return (
    <div className="grid grid-cols-5 gap-2">
      {ROLES.map((role) => {
        const player = team.getPlayerForRole(role);
        const meta = ROLE_META[role];
        const active = highlightRole === role;
        return (
          <div
            key={role}
            onClick={player && onPick ? () => onPick(player.id) : undefined}
            className={`glass relative overflow-hidden rounded-md p-2 text-center ${
              active ? "ring-2 ring-riot-red" : ""
            } ${player && onPick ? "cursor-pointer hover:border-white/30" : ""}`}
          >
            <span
              className="absolute inset-x-0 top-0 h-0.5"
              style={{ background: ROLE_HEX[role] }}
            />
            <div className={`text-xs ${meta.color}`}>
              {meta.icon} {role}
            </div>
            {player ? (
              <div className="mt-1 flex flex-col items-center gap-1">
                <PlayerPortrait
                  id={player.id}
                  name={player.name}
                  role={role}
                  size={40}
                  onClick={(e) => {
                    e.stopPropagation();
                    open(viewFromPlayer(player, role));
                  }}
                />
                <div className="display truncate text-sm font-bold leading-tight">
                  {player.name}
                </div>
                <div className="font-mono text-xs text-teal">{player.getOverall()}</div>
              </div>
            ) : (
              <div className="py-3 text-xs text-ink-700">—</div>
            )}
          </div>
        );
      })}
    </div>
  );
}
