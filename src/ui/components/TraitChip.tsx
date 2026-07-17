import { getTrait, TraitId } from "@/domain";
import { RARITY_META } from "../theme";

export function TraitChip({ id, small }: { id: TraitId; small?: boolean }) {
  const trait = getTrait(id);
  const rarity = RARITY_META[trait.rarity];
  return (
    <span
      title={trait.description}
      className={`inline-flex items-center gap-1 rounded border bg-black/20 ${
        rarity.className
      } ${small ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-1 text-xs"}`}
    >
      <span>{trait.icon}</span>
      <span className="display font-semibold">{trait.name}</span>
    </span>
  );
}
