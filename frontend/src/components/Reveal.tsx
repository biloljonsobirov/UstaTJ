"use client";

import { motion, useReducedMotion } from "framer-motion";
import { durations, easeOut, fadeUp } from "@/lib/motion";

export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : fadeUp.hidden}
      whileInView={fadeUp.show}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: durations.reveal, delay: reduce ? 0 : delay, ease: easeOut }}
    >
      {children}
    </motion.div>
  );
}
