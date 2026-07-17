// ============================================================================
// domain/Trait.ts
// Sistema de traits. Cada trait tem LÓGICA, não só texto.
// Um trait avalia um contexto de batalha e devolve uma contribuição (pontos)
// para o score do time dono. O engine soma essas contribuições.
// ============================================================================

import type { TraitId } from "./types";
import type { Player } from "./Player";
import type { Team } from "./Team";
import type { GameMap } from "./GameMap";

export type TraitRarity = "common" | "rare" | "epic" | "legendary";

// Contexto que o engine monta para cada avaliação de trait.
export interface TraitContext {
  self: Player; // jogador dono do trait
  team: Team; // time do jogador
  enemy: Team; // time adversário
  map: GameMap;
  stage: number; // fase atual (1..N)
  totalStages: number;
  isBoss: boolean;
  isEndless: boolean;
  // "momentum" do time antes dos traits: >0 ganhando, <0 perdendo. Usado por
  // traits reativos (ex.: Ice Veins performa melhor sob pressão).
  momentum: number;
}

export interface TraitContribution {
  flat: number; // pontos somados ao score de batalha do time dono
  reason: string; // texto para o log de batalha ("por que" o bônus aconteceu)
}

export interface Trait {
  id: TraitId;
  name: string;
  description: string;
  icon: string;
  rarity: TraitRarity;
  evaluate: (ctx: TraitContext) => TraitContribution;
}

const none = (): TraitContribution => ({ flat: 0, reason: "" });
const bonus = (flat: number, reason: string): TraitContribution => ({
  flat,
  reason,
});

// ---------------------------------------------------------------------------
// Registry de traits — a fonte da verdade da LÓGICA.
// ---------------------------------------------------------------------------
export const TRAITS: Record<TraitId, Trait> = {
  ice_veins: {
    id: "ice_veins",
    name: "Ice Veins",
    description:
      "Nervos de aço. Performa muito melhor quando o time está perdendo ou em fase de boss.",
    icon: "🧊",
    rarity: "epic",
    evaluate: (ctx) => {
      const underPressure = ctx.momentum < 0 || ctx.isBoss;
      if (!underPressure) return none();
      const value = Math.round(ctx.self.getStat("clutch") * 0.18);
      return bonus(value, `${ctx.self.name} mantém a frieza sob pressão`);
    },
  },

  lan_monster: {
    id: "lan_monster",
    name: "LAN Monster",
    description: "Cresce no palco. Bônus crescente conforme as fases avançam.",
    icon: "🔥",
    rarity: "epic",
    evaluate: (ctx) => {
      const progress = ctx.stage / Math.max(1, ctx.totalStages);
      const value = Math.round(6 + progress * 14 + (ctx.isEndless ? 8 : 0));
      return bonus(value, `${ctx.self.name} abraça o palco da LAN`);
    },
  },

  mastermind: {
    id: "mastermind",
    name: "Mastermind",
    description:
      "Cérebro tático. Amplifica o valor de utilidade de todo o time.",
    icon: "🧠",
    rarity: "legendary",
    evaluate: (ctx) => {
      const teamUtility = ctx.team.getTotalStat("utility");
      const value = Math.round(teamUtility * 0.04);
      return bonus(value, `${ctx.self.name} orquestra a execução do time`);
    },
  },

  timeout_genius: {
    id: "timeout_genius",
    name: "Timeout Genius",
    description:
      "Lê o adversário. Corta parte do momentum inimigo com ajustes de meio de série.",
    icon: "⏱️",
    rarity: "rare",
    evaluate: (ctx) => {
      if (ctx.momentum >= 0) return none();
      const value = Math.round(ctx.self.getStat("leadership") * 0.12);
      return bonus(value, `${ctx.self.name} chama o timeout perfeito`);
    },
  },

  leader: {
    id: "leader",
    name: "Leader",
    description: "IGL nato. Aumenta a sinergia e a comunicação do time inteiro.",
    icon: "🎖️",
    rarity: "rare",
    evaluate: (ctx) => {
      const value = Math.round(
        ctx.self.getStat("leadership") * 0.08 + ctx.team.size * 2
      );
      return bonus(value, `${ctx.self.name} comanda a estratégia`);
    },
  },

  flex_god: {
    id: "flex_god",
    name: "Flex God",
    description:
      "Joga qualquer coisa. Nunca sofre penalidade por atuar fora da role.",
    icon: "♻️",
    rarity: "rare",
    // A remoção da penalidade é tratada em Player.getEffectiveOverall();
    // aqui damos um leve bônus de composição.
    evaluate: (ctx) => bonus(4, `${ctx.self.name} encaixa em qualquer comp`),
  },

  anchor: {
    id: "anchor",
    name: "Anchor",
    description: "Segura o bomb site sozinho. Forte em mapas de defesa passiva.",
    icon: "⚓",
    rarity: "common",
    evaluate: (ctx) => {
      const mapBias = ctx.map.defenseSided ? 10 : 4;
      const value = Math.round(ctx.self.getStat("consistency") * 0.06 + mapBias);
      return bonus(value, `${ctx.self.name} ancora o site`);
    },
  },

  entry_king: {
    id: "entry_king",
    name: "Entry King",
    description: "Abre o site. Converte agressividade em first bloods.",
    icon: "🗡️",
    rarity: "common",
    evaluate: (ctx) => {
      const mapBias = ctx.map.attackSided ? 10 : 4;
      const value = Math.round(ctx.self.getStat("entry") * 0.09 + mapBias);
      return bonus(value, `${ctx.self.name} garante a entrada`);
    },
  },

  clutch_minister: {
    id: "clutch_minister",
    name: "Clutch Minister",
    description: "O último vivo é uma vantagem. Bônus fixo forte de clutch.",
    icon: "💎",
    rarity: "epic",
    evaluate: (ctx) =>
      bonus(
        Math.round(ctx.self.getStat("clutch") * 0.1),
        `${ctx.self.name} fecha o round no 1vX`
      ),
  },

  aim_god: {
    id: "aim_god",
    name: "Aim God",
    description: "Mira cirúrgica. Bônus consistente baseado em aim puro.",
    icon: "🎯",
    rarity: "epic",
    evaluate: (ctx) =>
      bonus(
        Math.round(ctx.self.getStat("aim") * 0.09),
        `${ctx.self.name} não erra o tiro`
      ),
  },

  veteran: {
    id: "veteran",
    name: "Veteran",
    description: "Já viu de tudo. Bônus escalando com a experiência nas finais.",
    icon: "🏛️",
    rarity: "common",
    evaluate: (ctx) => {
      const lateGame = ctx.stage >= Math.ceil(ctx.totalStages * 0.6);
      if (!lateGame) return bonus(3, `${ctx.self.name} mantém a calma`);
      return bonus(
        Math.round(ctx.self.getStat("experience") * 0.08),
        `${ctx.self.name} usa a experiência de palco`
      );
    },
  },

  rookie_phenom: {
    id: "rookie_phenom",
    name: "Rookie Phenom",
    description:
      "Sangue novo sem medo. Explode cedo, mas some nas fases finais.",
    icon: "🌟",
    rarity: "common",
    evaluate: (ctx) => {
      const earlyGame = ctx.stage <= Math.ceil(ctx.totalStages * 0.4);
      if (!earlyGame) return none();
      return bonus(
        Math.round(ctx.self.getStat("mechanics") * 0.08),
        `${ctx.self.name} joga sem medo`
      );
    },
  },
};

export function getTrait(id: TraitId): Trait {
  return TRAITS[id];
}

export function getTraits(ids: TraitId[]): Trait[] {
  return ids.map(getTrait);
}
