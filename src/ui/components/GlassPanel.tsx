import { motion } from "framer-motion";
import { ReactNode } from "react";

interface Props {
  children: ReactNode;
  className?: string;
  strong?: boolean;
  delay?: number;
}

export function GlassPanel({ children, className = "", strong, delay = 0 }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay, ease: "easeOut" }}
      className={`${strong ? "glass-strong" : "glass"} rounded-lg ${className}`}
    >
      {children}
    </motion.div>
  );
}
