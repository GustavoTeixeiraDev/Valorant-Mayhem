import { motion } from "framer-motion";

export function StatBar({
  label,
  value,
  accent = "#0fd9c1",
}: {
  label: string;
  value: number;
  accent?: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-24 shrink-0 text-[11px] uppercase tracking-wide text-ink-500">
        {label}
      </span>
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-void-500">
        <motion.div
          className="h-full rounded-full"
          style={{ background: accent }}
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />
      </div>
      <span className="w-8 shrink-0 text-right font-mono text-xs text-ink-300">
        {value}
      </span>
    </div>
  );
}
