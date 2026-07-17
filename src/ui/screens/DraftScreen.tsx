import { AnimatePresence, motion } from "framer-motion";
import { useRun } from "@/state";
import { Role } from "@/domain";
import { openRolesOf, teamRoster, assignableRoles, resolveDraftRole } from "@/engine";
import { ROLE_META, ROLE_HEX } from "../theme";
import { GlassPanel, PlayerCard, RosterBar } from "../components";
import { viewFromData } from "../viewAdapters";

export function DraftScreen() {
  const run = useRun((s) => s.run);
  const draft = useRun((s) => s.draft);
  const selectTeam = useRun((s) => s.selectDraftTeam);
  const selectTargetRole = useRun((s) => s.selectTargetRole);
  const draftPlayer = useRun((s) => s.draftPlayer);
  const reroll = useRun((s) => s.rerollDraft);
  useRun((s) => s.rev);

  if (!run || !draft.teams) return null;

  const filled = run.roster
    .getSlots()
    .filter((s) => s.player)
    .map((s) => s.role);
  const openRoles = openRolesOf(filled);
  const picksDone = 5 - openRoles.length;

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="display text-sm tracking-[0.3em] text-teal">
            DRAFT · {picksDone}/5
          </p>
          <h2 className="display text-4xl font-bold">Monte seu roster</h2>
          <p className="text-sm text-ink-500">
            Escolha a <span className="text-ink-100">posição</span> que quer preencher,
            depois o time e o jogador.
          </p>
        </div>
        <button onClick={reroll} disabled={run.rerolls <= 0} className="btn-ghost">
          🎲 Reroll ({run.rerolls})
        </button>
      </div>

      {/* Seletor de posição */}
      <div className="mb-6">
        <p className="mb-2 text-xs uppercase tracking-wider text-ink-500">
          Posição a preencher
        </p>
        <div className="flex flex-wrap gap-2">
          <RoleChip
            active={draft.targetRole === null}
            label="Qualquer"
            color="#8b98a5"
            onClick={() => selectTargetRole(null)}
          />
          {openRoles.map((r) => (
            <RoleChip
              key={r}
              active={draft.targetRole === r}
              label={`${ROLE_META[r].icon} ${r}`}
              color={ROLE_HEX[r]}
              onClick={() => selectTargetRole(r)}
            />
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {!draft.selectedTeam ? (
          <motion.div
            key="teams"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid gap-4 md:grid-cols-3"
          >
            {draft.teams.map((team, i) => {
              const players = teamRoster(team, run.usedPlayerIds);
              return (
                <GlassPanel key={team.id} delay={i * 0.05} className="flex flex-col p-5">
                  <div className="mb-1 flex items-baseline justify-between">
                    <h3 className="display text-2xl font-bold">{team.name}</h3>
                    <span className="font-mono text-sm text-teal">{team.year}</span>
                  </div>
                  <p className="mb-3 text-xs uppercase tracking-wide text-ink-500">
                    {team.region} · {players.length} jogadores
                  </p>
                  <div className="flex-1 space-y-1 text-sm">
                    {players.map((p) => {
                      const canTarget =
                        draft.targetRole === null ||
                        assignableRoles(p, openRoles).includes(draft.targetRole);
                      return (
                        <div
                          key={p.id}
                          className={`flex justify-between ${
                            canTarget ? "text-ink-300" : "text-ink-700 line-through"
                          }`}
                        >
                          <span>{p.name}</span>
                          <span className="font-mono text-ink-500">{p.role}</span>
                        </div>
                      );
                    })}
                  </div>
                  <button
                    onClick={() => selectTeam(team.id)}
                    className="btn-primary mt-4 w-full"
                  >
                    Ver {team.name}
                  </button>
                </GlassPanel>
              );
            })}
          </motion.div>
        ) : (
          <motion.div
            key="players"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <button
              onClick={() => selectTeam("")}
              className="mb-4 text-sm text-ink-500 hover:text-ink-100"
            >
              ← Trocar de time
            </button>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {teamRoster(draft.selectedTeam, run.usedPlayerIds).map((p) => {
                const target = draft.targetRole;
                const assigned: Role | null = target
                  ? assignableRoles(p, openRoles).includes(target)
                    ? target
                    : null
                  : resolveDraftRole(p, openRoles, null);
                const draftable = assigned !== null;
                return (
                  <div key={p.id} className="relative">
                    {draftable && (
                      <span
                        className="absolute -top-2 right-2 z-10 rounded px-2 py-0.5 text-[10px] font-semibold text-void-900"
                        style={{ background: ROLE_HEX[assigned!] }}
                      >
                        → {assigned}
                      </span>
                    )}
                    <PlayerCard
                      player={viewFromData(p, assigned ?? p.role)}
                      onClick={draftable ? () => draftPlayer(p.id) : undefined}
                      disabled={!draftable}
                    />
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-10">
        <p className="mb-2 text-xs uppercase tracking-wider text-ink-500">Seu Roster</p>
        <RosterBar team={run.roster} highlightRole={draft.targetRole ?? undefined} />
      </div>
    </div>
  );
}

function RoleChip({
  active,
  label,
  color,
  onClick,
}: {
  active: boolean;
  label: string;
  color: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`display rounded-sm border px-4 py-2 text-sm font-semibold transition-all ${
        active ? "text-void-900" : "text-ink-300 hover:text-ink-100"
      }`}
      style={{
        background: active ? color : "transparent",
        borderColor: active ? color : "rgba(255,255,255,0.15)",
      }}
    >
      {label}
    </button>
  );
}
