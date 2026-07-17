// ============================================================================
// engine/shop.ts
// Config da loja (credit sink). Preços e magnitudes dos upgrades. Lógica pura;
// o store aplica os efeitos e debita os créditos.
// ============================================================================

import { TraitId } from "@/domain";
import { RNG } from "./rng";

export interface ShopConfig {
  prices: {
    statUpgrade: number; // +stat num jogador
    overallUpgrade: number; // +overall num jogador
    trait: number; // trait novo num jogador
    reroll: number; // +1 reroll
    heal: number; // +moral
    teamOverall: number; // +overall no time todo
  };
  statAmount: number;
  overallAmount: number;
  healAmount: number;
  teamOverallAmount: number;
}

export const SHOP: ShopConfig = {
  prices: {
    statUpgrade: 45,
    overallUpgrade: 90,
    trait: 130,
    reroll: 40,
    heal: 45,
    teamOverall: 160,
  },
  statAmount: 4,
  overallAmount: 2,
  healAmount: 25,
  teamOverallAmount: 1,
};

// Traits que a loja pode contratar (evita os muito situacionais).
export const SHOP_TRAITS: TraitId[] = [
  "aim_god",
  "clutch_minister",
  "entry_king",
  "anchor",
  "mastermind",
  "veteran",
  "ice_veins",
  "lan_monster",
  "leader",
];

export function rollShopTrait(rng: RNG): TraitId {
  return rng.pick(SHOP_TRAITS);
}
