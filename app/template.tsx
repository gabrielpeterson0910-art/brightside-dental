"use client";
import { useReducedMotion } from "@/components/motion";
import { motion } from "motion/react";

export default function Template({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <>
      {!reduce && (
        <motion.div aria-hidden className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left"
          style={{ background: "linear-gradient(90deg,#1D4ED8,#2F6BFF,#8CC8FF,#FFC65C)" }}
          initial={{ scaleX: 0, opacity: 1 }} animate={{ scaleX: 1, opacity: 0 }}
          transition={{ scaleX: { duration: 0.6, ease: [0.65, 0, 0.35, 1] }, opacity: { delay: 0.55, duration: 0.3 } }} />
      )}
      <motion.div initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}>
        {children}
      </motion.div>
    </>
  );
}
