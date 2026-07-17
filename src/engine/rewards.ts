// ============================================================================
// engine/rewards.ts
// Recompensas pós-vitória. O jogador escolhe UMA entre várias opções geradas.
// Categorias: Créditos, Upgrades de stat, Novos traits, Rerolls, Cura.
// Recompensas com scope "player" pedem que a UI escolha um jogador do roster.
// ============================================================================

import { StatKey, STAT_KEYS, TraitId } from "@/domain";
import { RunEffect } from "./effects";
import { DifficultyConfig } from "./difficulty";
import { RNG } from "./rng";

export type RewardScope = "team" | "player";

export interface Reward {
  id: string;
  title: string;
  icon: string;
  description: string;
  scope: RewardScope; // "player" => UI seleciona o alvo antes de aplicar
  effects: RunEffect[];
}

const UPGRADEABLE_STATS: StatKey[] = STAT_KEYS;

// Traits que podem cair como recompensa (evita traits muito situacionais).
const REWARD_TRAITS: TraitId[] = [
  "aim_god",
  "clutch_minister",
  "entry_king",
  "anchor",
  "mastermind",
  "veteran",
  "ice_veins",
  "lan_monster",
];

/** Gera 3 recompensas variadas, escaladas pela dificuldade. */
export function generateRewards(cfg: DifficultyConfig, rng: RNG): Reward[] {
  const rewards: Reward[] = [];
  const generators = rng.shuffle([
    () => creditReward(cfg, rng),
    () => statReward(cfg, rng, "player"),
    () => statReward(cfg, rng, "team"),
    () => traitReward(rng),
    () => rerollReward(rng),
    () => healReward(cfg, rng),
  ]);

  for (const gen of generators) {
    if (rewards.length >= 3) break;
    rewards.push(gen());
  }
  return rewards;
}

function creditReward(cfg: DifficultyConfig, rng: RNG): Reward {
  const amount = Math.round(rng.int(80, 140) * cfg.rewardMult);
  return {
    id: `credits-${amount}`,
    title: "Prêmio em Créditos",
    icon: "💰",
    description: `Ganhe ${amount} créditos para gastar na loja.`,
    scope: "team",
    effects: [{ type: "credits", amount }],
  };
}

function statReward(
  cfg: DifficultyConfig,
  rng: RNG,
  scope: RewardScope
): Reward {
  const stat = rng.pick(UPGRADEABLE_STATS);
  const amount = Math.round(rng.int(4, 7) * cfg.rewardMult);
  const target = scope === "player" ? "jogador escolhido" : "time todo";
  return {
    id: `stat-${scope}-${stat}-${amount}`,
    title: scope === "player" ? "Treino Individual" : "Treino Coletivo",
    icon: "📈",
    description: `+${amount} ${stat} para ${target}.`,
    scope,
    effects: [
      {
        type: "stat",
        // alvo definitivo é resolvido no store (player escolhido ou todos)
        target: scope === "player" ? { kind: "player", playerId: "" } : { kind: "all" },
        stat,
        amount,
        source: "Reward",
      },
    ],
  };
}

function traitReward(rng: RNG): Reward {
  const trait = rng.pick(REWARD_TRAITS);
  return {
    id: `trait-${trait}`,
    title: "Novo Trait",
    icon: "✨",
    description: `Concede o trait "${trait}" a um jogador do roster.`,
    scope: "player",
    effects: [
      { type: "trait", target: { kind: "player", playerId: "" }, trait, source: "Reward" },
    ],
  };
}

function rerollReward(rng: RNG): Reward {
  const amount = rng.int(1, 2);
  return {
    id: `rerolls-${amount}`,
    title: "Rerolls Extras",
    icon: "🎲",
    description: `Ganhe ${amount} reroll(s) para a loja e drafts futuros.`,
    scope: "team",
    effects: [{ type: "rerolls", amount }],
  };
}

function healReward(cfg: DifficultyConfig, rng: RNG): Reward {
  const amount = Math.round(rng.int(20, 35) * cfg.rewardMult);
  return {
    id: `heal-${amount}`,
    title: "Recuperar Moral",
    icon: "❤️",
    description: `Restaura ${amount} de moral do time.`,
    scope: "team",
    effects: [{ type: "heal", amount }],
  };
}
