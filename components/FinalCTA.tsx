"use client";
import { useMemo, useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { Phone } from "lucide-react";
import { Button } from "./Button";
import { WordReveal, Reveal, useReducedMotion } from "./motion";
import { CLINIC } from "@/lib/data";
import SunShader from "./SunShader";

// the closing sun sits on the horizon arc, a bookend to the opening sunrise
const ctaAnchor = (w: number, h: number): [number, number, number] =>
  w >= 768 ? [w / 2, h * 0.7 + 110, 520] : [w / 2, h * 0.7 + 80, 380];

export default function FinalCTA() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const sunY = useTransform(scrollYProgress, [0, 1], reduce ? ["-8%", "-8%"] : ["60%", "-8%"]);
  const glow = useTransform(scrollYProgress, [0, 1], [0.25, 1]);
  // rises as the section scrolls in (the shader reads 1 as fully set)
  const rise = useMemo(() => ({ get: () => 1 - scrollYProgress.get() }), [scrollYProgress]);
  return (
    <section className="px-3 py-16 md:px-6 md:py-24">
      <div ref={ref} className="on-dark grain relative mx-auto max-w-[1360px] overflow-hidden rounded-[32px] bg-navy px-6 pb-44 pt-24 text-center text-white md:pb-56 md:pt-32">
        <motion.div aria-hidden style={{ opacity: glow }} className="absolute inset-0" >
          <div className="absolute inset-0" style={{ background: "radial-gradient(90% 60% at 50% 75%, #1D4ED8 0%, #0E2A66 45%, transparent 80%)" }} />
        </motion.div>
        <SunShader className="sun-gl pointer-events-none absolute inset-0 h-full w-full" progress={rise} anchor={ctaAnchor} />
        <motion.div aria-hidden style={{ y: sunY }} className="sun-css absolute left-1/2 top-[70%] h-[520px] w-[520px] -translate-x-1/2 rounded-full md:h-[720px] md:w-[720px]">
          <div className="h-full w-full rounded-full" style={{ background: "radial-gradient(circle, #FFE3A3 0%, rgba(255,198,92,.55) 22%, rgba(140,200,255,.18) 45%, transparent 68%)" }} />
        </motion.div>
        <svg aria-hidden viewBox="0 0 1200 200" preserveAspectRatio="none" className="absolute inset-x-0 top-[70%] h-[200px] w-full">
          <path d="M0 40 Q600 230 1200 40" fill="none" stroke="url(#cta-arc)" strokeWidth="1.5" />
          <path d="M0 40 Q600 230 1200 40 L1200 200 L0 200 Z" fill="#071631" />
          <defs><linearGradient id="cta-arc" x1="0" x2="1"><stop offset="0" stopColor="#8CC8FF" stopOpacity="0" /><stop offset=".5" stopColor="#8CC8FF" /><stop offset="1" stopColor="#8CC8FF" stopOpacity="0" /></linearGradient></defs>
        </svg>
        <div aria-hidden className="absolute inset-x-0 bottom-0 bg-navy" style={{ top: "calc(70% + 199px)" }} />
        <div className="relative">
          <WordReveal parts={["Ready when", { accent: "you" }, "are."]} className="font-display mx-auto max-w-3xl text-[44px] font-medium leading-[1.02] md:text-[88px]" />
          <Reveal delay={0.2}><p className="mx-auto mt-6 max-w-xl text-[17px] leading-relaxed text-white/70 md:text-[20px]">Book online in about 60 seconds. Same-week appointments, most insurance accepted.</p></Reveal>
          <Reveal delay={0.3} className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button href="/contact#book" size="lg" arrow>Book appointment</Button>
            <Button href={`tel:${CLINIC.tel}`} variant="light" size="lg" icon={<Phone className="h-4 w-4" />}>Call {CLINIC.phone}</Button>
          </Reveal>
          <Reveal delay={0.4}><p className="mt-8 text-[14px] text-white/60">Mon–Thu 7 AM–6 PM · Fri 7 AM–2 PM · Sat by appointment</p></Reveal>
        </div>
      </div>
    </section>
  );
}
