"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { Clock, ShieldCheck, ArrowRight } from "lucide-react";
import { Reveal, WordReveal, EASE, useReducedMotion } from "./motion";
import { nextSlots } from "@/lib/schedule";

// The page is built once and read for months, so the first render carries no date at all.
const PLACEHOLDER = [
  { label: "Next open day · morning", iso: "" },
  { label: "Next open day · afternoon", iso: "" },
  { label: "The day after · morning", iso: "" },
];

/** First block after the sunrise: openings you can tap, right where intent is highest. */
export default function NextOpenings() {
  const reduce = useReducedMotion();
  const [slots, setSlots] = useState<{ label: string; iso: string }[]>(PLACEHOLDER);
  useEffect(() => setSlots(nextSlots()), []);
  const rx = useSpring(0, { stiffness: 150, damping: 18 }), ry = useSpring(0, { stiffness: 150, damping: 18 });
  const glareX = useMotionValue(50);
  const glare = useTransform(glareX, (v) => `radial-gradient(400px circle at ${v}% 0%, rgba(255,255,255,.7), transparent 50%)`);
  const onCard = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * 12); rx.set(-(py - 0.5) * 10); glareX.set(px * 100);
  };
  const offCard = () => { rx.set(0); ry.set(0); };
  return (
    <section className="relative py-20 md:py-28">
      <div className="mx-auto grid max-w-[1040px] items-center gap-12 px-5 md:grid-cols-2 md:px-8">
        <div>
          <Reveal><span className="eyebrow"><span className="pulse-dot" aria-hidden /> Now accepting new patients</span></Reveal>
          <WordReveal parts={["Same-week,", { accent: "for real." }]} className="font-display mt-5 text-[40px] font-medium leading-[1.03] tracking-[-0.035em] md:text-[56px]" />
          <Reveal delay={0.1}><p className="mt-5 max-w-[30rem] text-[17px] leading-relaxed text-ink-2 md:text-[19px]">Dr. Okafor&rsquo;s next open chairs, always counted from today. Tap one and the booking form opens with that time already filled in.</p></Reveal>
        </div>
        <Reveal delay={0.1} className="[perspective:1200px]">
            <motion.div onPointerMove={onCard} onPointerLeave={offCard} style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
              className="glass relative mx-auto max-w-[440px] overflow-hidden rounded-[28px] p-6 md:p-7">
              <motion.div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: glare }} />
              <div className="relative flex items-start justify-between">
                <div>
                  <p className="font-display text-[22px] font-medium tracking-[-0.02em]">Next openings</p>
                  <p className="mt-1 text-[14px] text-ink-2">Dr. Maya Okafor · Cleaning & exam</p>
                </div>
                <span className="block h-12 w-12 overflow-hidden rounded-2xl bg-sky-soft"><Image src="/img/team-maya.jpg" alt="Dr. Maya Okafor" width={96} height={96} className="h-12 w-12 rounded-2xl object-cover object-[50%_8%] scale-[1.9] origin-top" /></span>
              </div>
              <ul className="relative mt-6 space-y-2.5">
                {slots.map((s, i) => (
                  <motion.li key={i} initial={{ opacity: 0, x: 12 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, ease: EASE, delay: 0.2 + i * 0.07 }}>
                    <Link href={s.iso ? `/contact?slot=${encodeURIComponent(s.iso)}#book` : "/contact#book"}
                      className="group flex items-center justify-between rounded-2xl border border-line bg-white/80 px-4 py-3.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-2 hover:shadow-card">
                      <span className="flex items-center gap-3 text-[15px] font-semibold text-ink">
                        <span className="grid h-8 w-8 place-items-center rounded-lg bg-sky-soft text-brand"><Clock className="h-4 w-4" aria-hidden /></span>
                        {s.label}
                      </span>
                      <ArrowRight className="h-4 w-4 -translate-x-1 text-brand opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" aria-hidden />
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <Link href="/contact#book" className="link-underline relative mt-4 inline-block text-[14px] font-semibold text-brand">See all times →</Link>
              <div className="relative mt-5 flex items-center gap-2 border-t border-line pt-4 text-[13px] text-ink-2">
                <ShieldCheck className="h-4 w-4 shrink-0 text-ok" aria-hidden />
                Most insurance accepted · No-insurance plan from $29/mo
              </div>
            </motion.div>
        </Reveal>
      </div>
    </section>
  );
}
