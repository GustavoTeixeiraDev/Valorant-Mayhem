// Mapas de estilo compartilhados pela UI (cores por role, ícones, raridade).
import { Role, TraitRarity } from "@/domain";

export const ROLE_META: Record<
  Role,
  { color: string; ring: string; icon: string }
> = {
  Duelist: { color: "text-role-duelist", ring: "ring-role-duelist/50", icon: "⚔️" },
  Initiator: { color: "text-role-initiator", ring: "ring-role-initiator/50", icon: "🎯" },
  Controller: { color: "text-role-controller", ring: "ring-role-controller/50", icon: "🌫️" },
  Sentinel: { color: "text-role-sentinel", ring: "ring-role-sentinel/50", icon: "🛡️" },
  Flex: { color: "text-role-flex", ring: "ring-role-flex/40", icon: "♾️" },
};

export const ROLE_HEX: Record<Role, string> = {
  Duelist: "#ff6b6b",
  Initiator: "#f7b955",
  Controller: "#9b7bff",
  Sentinel: "#3ec6a4",
  Flex: "#dfe3e8",
};

export const RARITY_META: Record<
  TraitRarity,
  { label: string; className: string }
> = {
  common: { label: "Comum", className: "text-ink-300 border-ink-700" },
  rare: { label: "Raro", className: "text-teal border-teal/40" },
  epic: { label: "Épico", className: "text-role-controller border-role-controller/40" },
  legendary: { label: "Lendário", className: "text-gold border-gold/50" },
};

export function overallColor(overall: number): string {
  if (overall >= 88) return "text-gold";
  if (overall >= 84) return "text-teal";
  if (overall >= 80) return "text-ink-100";
  return "text-ink-300";
}
