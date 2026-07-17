import { useState } from "react";
import { useRun } from "@/state";
import { STAT_KEYS, StatKey } from "@/domain";
import { SHOP } from "@/engine";
import { GlassPanel, PlayerPortrait } from "../components";
import { ROLE_HEX, ROLE_META, overallColor } from "../theme";

export function ShopScreen() {
  const run = useRun((s) => s.run);
  const closeShop = useRun((s) => s.closeShop);
  const buyStat = useRun((s) => s.buyStatUpgrade);
  const buyOverall = useRun((s) => s.buyOverallUpgrade);
  const buyTrait = useRun((s) => s.buyTrait);
  const buyReroll = useRun((s) => s.buyReroll);
  const buyHeal = useRun((s) => s.buyHeal);
  const buyTeamOverall = useRun((s) => s.buyTeamOverall);
  useRun((s) => s.rev);

  const slots = run?.roster.getSlots().filter((s) => s.player) ?? [];
  const [selectedId, setSelectedId] = useState<string | null>(
    slots[0]?.player?.id ?? null
  );

  if (!run) return null;
  const credits = run.credits;
  const selected =
    slots.find((s) => s.player?.id === selectedId) ?? slots[0] ?? null;
  const player = selected?.player ?? null;
  const role = selected?.role ?? "Flex";

  const can = (cost: number) => credits >= cost;

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="display text-sm tracking-[0.3em] text-teal">LOJA</p>
          <h2 className="display text-4xl font-bold">Aprimore seu time</h2>
          <p className="text-sm text-ink-500">
            Gaste créditos para deixar o roster forte o bastante para o boss.
          </p>
        </div>
        <div className="flex items-center gap-4 font-mono text-sm">
          <span className="text-gold">💰 {credits}</span>
          <span className="text-teal">🎲 {run.rerolls}</span>
          <span className="text-role-sentinel">
            ❤️ {run.morale}/{run.maxMorale}
          </span>
        </div>
      </div>

      {/* Compras globais */}
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <ShopButton
          icon="🎲"
          title="Comprar Reroll"
          desc="+1 reroll para draft/loja"
          price={SHOP.prices.reroll}
          disabled={!can(SHOP.prices.reroll)}
          onClick={buyReroll}
        />
        <ShopButton
          icon="❤️"
          title="Recuperar Moral"
          desc={`+${SHOP.healAmount} de moral`}
          price={SHOP.prices.heal}
          disabled={!can(SHOP.prices.heal) || run.morale >= run.maxMorale}
          onClick={buyHeal}
        />
        <ShopButton
          icon="⭐"
          title="Overall do Time"
          desc={`+${SHOP.teamOverallAmount} overall em todos`}
          price={SHOP.prices.teamOverall}
          disabled={!can(SHOP.prices.teamOverall)}
          onClick={buyTeamOverall}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        {/* Seleção de jogador */}
        <div>
          <p className="mb-2 text-xs uppercase tracking-wider text-ink-500">
            Jogador
          </p>
          <div className="space-y-2">
            {slots.map((s) => {
              const p = s.player!;
              const active = p.id === selectedId;
              return (
                <button
                  key={p.id}
                  onClick={() => setSelectedId(p.id)}
                  className={`glass flex w-full items-center gap-3 rounded-md p-2 text-left transition-colors ${
                    active ? "ring-2 ring-riot-red" : "hover:border-white/25"
                  }`}
                >
                  <PlayerPortrait id={p.id} name={p.name} role={s.role} size={40} />
                  <div className="min-w-0 flex-1">
                    <div className="display truncate text-sm font-bold">{p.name}</div>
                    <div className={`text-xs ${ROLE_META[s.role].color}`}>
                      {ROLE_META[s.role].icon} {s.role}
                    </div>
                  </div>
                  <span className={`font-mono text-sm ${overallColor(p.getOverall())}`}>
                    {p.getOverall()}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Upgrades do jogador selecionado */}
        {player && (
          <GlassPanel className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <PlayerPortrait id={player.id} name={player.name} role={role} size={48} />
                <div>
                  <h3 className="display text-2xl font-bold">{player.name}</h3>
                  <p className="text-xs text-ink-500">
                    {player.team} · {player.year}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <MiniBuy
                  label={`Overall +${SHOP.overallAmount}`}
                  price={SHOP.prices.overallUpgrade}
                  disabled={!can(SHOP.prices.overallUpgrade)}
                  onClick={() => buyOverall(player.id)}
                  accent="#e2c044"
                />
                <MiniBuy
                  label="Novo Trait"
                  price={SHOP.prices.trait}
                  disabled={!can(SHOP.prices.trait)}
                  onClick={() => buyTrait(player.id)}
                  accent="#9b7bff"
                />
              </div>
            </div>

            <p className="mb-2 text-xs uppercase tracking-wider text-ink-500">
              Treinar atributo (+{SHOP.statAmount} · {SHOP.prices.statUpgrade}💰)
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {STAT_KEYS.map((k) => (
                <StatUpgradeRow
                  key={k}
                  stat={k}
                  value={player.getStat(k)}
                  accent={ROLE_HEX[role]}
                  disabled={!can(SHOP.prices.statUpgrade) || player.getStat(k) >= 100}
                  onClick={() => buyStat(player.id, k)}
                />
              ))}
            </div>
          </GlassPanel>
        )}
      </div>

      <div className="mt-8 text-center">
        <button className="btn-primary px-12 py-4 text-base" onClick={closeShop}>
          ✔ Concluir e voltar
        </button>
      </div>
    </div>
  );
}

function ShopButton({
  icon,
  title,
  desc,
  price,
  disabled,
  onClick,
}: {
  icon: string;
  title: string;
  desc: string;
  price: number;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="glass flex items-center gap-3 rounded-lg p-4 text-left transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40"
    >
      <span className="text-3xl">{icon}</span>
      <div className="flex-1">
        <div className="display font-bold">{title}</div>
        <div className="text-xs text-ink-500">{desc}</div>
      </div>
      <span className="font-mono text-sm text-gold">{price}💰</span>
    </button>
  );
}

function MiniBuy({
  label,
  price,
  disabled,
  onClick,
  accent,
}: {
  label: string;
  price: number;
  disabled?: boolean;
  onClick: () => void;
  accent: string;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="rounded-sm border px-3 py-2 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40"
      style={{ borderColor: `${accent}66`, color: accent }}
    >
      {label}
      <span className="ml-1 font-mono text-ink-300">{price}💰</span>
    </button>
  );
}

function StatUpgradeRow({
  stat,
  value,
  accent,
  disabled,
  onClick,
}: {
  stat: StatKey;
  value: number;
  accent: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-24 shrink-0 text-[11px] uppercase tracking-wide text-ink-500">
        {stat}
      </span>
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-void-500">
        <div className="h-full rounded-full" style={{ width: `${value}%`, background: accent }} />
      </div>
      <span className="w-7 text-right font-mono text-xs text-ink-300">{value}</span>
      <button
        onClick={onClick}
        disabled={disabled}
        className="rounded-sm bg-riot-red/80 px-2 py-0.5 text-xs font-bold text-white transition-colors hover:bg-riot-red disabled:cursor-not-allowed disabled:opacity-30"
      >
        +{SHOP.statAmount}
      </button>
    </div>
  );
}
