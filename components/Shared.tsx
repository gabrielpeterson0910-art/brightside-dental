"use client";
import { useState } from "react";
import { motion } from "motion/react";
import { Plus } from "lucide-react";
import { WordReveal, Reveal, EASE, useReducedMotion } from "./motion";
import LightGlyph from "./LightGlyph";

type Part = string | { accent: string };

export function PageHero({ eyebrow, title, sub, children, glyph }: { eyebrow: string; title: Part[]; sub: string; children?: React.ReactNode; glyph?: "tooth" | "pin" }) {
  const reduce = useReducedMotion();
  return (
    <section className="grain relative isolate overflow-hidden pt-[72px]">
      <div aria-hidden className="absolute inset-0 -z-20" style={{ background: "linear-gradient(180deg,#DCEBFF 0%,#EEF5FF 50%,#FFFFFF 100%)" }} />
      <motion.div aria-hidden className="absolute -right-40 -top-40 -z-10 h-[620px] w-[620px] rounded-full"
        initial={reduce ? false : { opacity: 0, y: 60, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 1.3, ease: EASE }}
        style={{ background: "radial-gradient(circle, #FFF1CC 0%, rgba(255,198,92,.5) 18%, rgba(140,200,255,.3) 45%, transparent 68%)" }} />
      <svg aria-hidden viewBox="0 0 1440 120" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 -z-10 h-[90px] w-full">
        <path d="M0 20 Q720 160 1440 20 L1440 120 L0 120 Z" fill="#fff" />
        <motion.path d="M0 20 Q720 160 1440 20" fill="none" stroke="#8CC8FF" strokeWidth="1.5" vectorEffect="non-scaling-stroke"
          initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1, ease: [0.65, 0, 0.35, 1], delay: 0.15 }} />
      </svg>
      {glyph && <LightGlyph glyph={glyph} className="pointer-events-none absolute inset-0 -z-10 h-full w-full" />}
      <div className="mx-auto max-w-[1280px] px-5 pb-28 pt-16 md:px-8 md:pb-36 md:pt-24">
        <motion.span className="eyebrow !bg-white/70" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }}>{eyebrow}</motion.span>
        <WordReveal as="h1" onLoad delay={0.1} parts={title} className="font-display mt-6 max-w-4xl text-[48px] font-medium leading-[1] tracking-[-0.035em] md:text-[80px]" />
        <motion.p className="mt-6 max-w-xl text-[18px] leading-relaxed text-ink-2 md:text-[20px]" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.45 }}>{sub}</motion.p>
        {children && <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.55 }}>{children}</motion.div>}
      </div>
    </section>
  );
}

export function FAQ({ title, items, id }: { title: Part[]; items: { q: string; a: string }[]; id?: string }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id={id} className="py-20 md:py-28">
      <div className="mx-auto grid max-w-[1280px] gap-10 px-5 md:px-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Reveal><span className="eyebrow">FAQ</span></Reveal>
          <WordReveal parts={title} className="font-display mt-5 text-[36px] font-medium leading-[1.05] tracking-[-0.03em] md:text-[48px]" />
        </div>
        <ul className="border-t border-line lg:col-span-8">
          {items.map((it, i) => {
            const isOpen = open === i;
            return (
              <Reveal as="li" key={it.q} delay={i * 0.04} y={12} className="border-b border-line">
                <h3>
                  <button type="button" onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen} aria-controls={`faq-${id}-${i}`}
                    className="group flex w-full items-center justify-between gap-6 py-6 text-left">
                    <span className="font-display text-[20px] font-medium tracking-[-0.015em] text-ink md:text-[22px]">{it.q}</span>
                    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border transition-all duration-300 ${isOpen ? "rotate-45 border-brand bg-brand text-white" : "border-line text-ink group-hover:border-brand-2"}`}>
                      <Plus className="h-4 w-4" aria-hidden />
                    </span>
                  </button>
                </h3>
                {/* every answer stays in the page, so search engines and "find in page" can read it */}
                <motion.div id={`faq-${id}-${i}`} initial={false} aria-hidden={!isOpen}
                  animate={isOpen ? { height: "auto", opacity: 1, visibility: "visible" } : { height: 0, opacity: 0, transitionEnd: { visibility: "hidden" } }}
                  transition={{ duration: 0.4, ease: EASE, visibility: { duration: 0 } }} className="overflow-hidden">
                  <p className="max-w-2xl pb-6 text-[16.5px] leading-relaxed text-ink-2">{it.a}</p>
                </motion.div>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
