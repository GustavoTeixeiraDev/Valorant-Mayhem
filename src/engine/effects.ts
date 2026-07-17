// ============================================================================
// engine/effects.ts
// RunEffect: dados puros que descrevem uma mudança permanente na run.
// O engine (eventos/recompensas) PRODUZ efeitos; o store os APLICA.
// Assim a lógica de geração fica desacoplada do estado do React.
// ============================================================================

import { StatKey, TraitId } from "@/domain";

export type EffectTarget =
  | { kind: "all" } // todos do roster
  | { kind: "random" } // um jogador aleatório
  | { kind: "role"; role: string } // jogador de uma role
  | { kind: "player"; playerId: string }; // jogador específico

export type RunEffect =
  | { type: "stat"; target: EffectTarget; stat: StatKey | "overall"; amount: number; source: string }
  | { type: "trait"; target: EffectTarget; trait: TraitId; source: string }
  | { type: "credits"; amount: number }
  | { type: "rerolls"; amount: number }
  | { type: "heal"; amount: number } // restaura "moral"/HP da run
  | { type: "maxHeal"; amount: number }; // aumenta o teto de moral

export function describeEffect(e: RunEffect): string {
  switch (e.type) {
    case "stat": {
      const sign = e.amount >= 0 ? "+" : "";
      const who = targetLabel(e.target);
      return `${sign}${e.amount} ${e.stat} (${who})`;
    }
    case "trait":
      return `Novo trait: ${e.trait} (${targetLabel(e.target)})`;
    case "credits":
      return `${e.amount >= 0 ? "+" : ""}${e.amount} créditos`;
    case "rerolls":
      return `${e.amount >= 0 ? "+" : ""}${e.amount} rerolls`;
    case "heal":
      return `+${e.amount} moral`;
    case "maxHeal":
      return `+${e.amount} moral máxima`;
  }
}

function targetLabel(t: EffectTarget): string {
  switch (t.kind) {
    case "all":
      return "time todo";
    case "random":
      return "um jogador";
    case "role":
      return t.role;
    case "player":
      return "jogador escolhido";
  }
}
