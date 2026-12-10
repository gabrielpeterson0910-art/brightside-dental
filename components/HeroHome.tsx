"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useScroll, useTransform, useMotionValue, useSpring } from "motion/react";
import { Clock, Star, ShieldCheck, ArrowRight } from "lucide-react";
import { Button } from "./Button";
import { WordReveal, EASE, useReducedMotion } from "./motion";
import SunShader from "./SunShader";

const sunAnchor = (w: number): [number, number, number] =>
  w >= 768 ? [w - 330, 450, 551] : [w - 20, 580, 396];

function nextSlots() {
  const out: { label: string; iso: string }[] = [];
  const times = [["9:30 AM", "09:30"], ["2:15 PM", "14:15"], ["8:00 AM", "08:00"]];
  const d = new Date();
  let i = 0;
  while (out.length < 3 && i < 14) {
    d.setDate(d.getDate() + 1); i++;
    const dow = d.getDay();
    if (dow === 0 || dow === 6) continue;
    const take = out.length === 0 ? [0, 1] : [2];
    for (const t of take) {
      if (out.length >= 3) break;
      const day = d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}T${times[t][1]}`;
      out.push({ label: `${day} · ${times[t][0]}`, iso });
    }
  }
  return out;
}

export default function HeroHome() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [slots, setSlots] = useState<{ label: string; iso: string }[]>([
    { label: "Thu, Dec 11 · 9:30 AM", iso: "" }, { label: "Thu, Dec 11 · 2:15 PM", iso: "" }, { label: "Fri, Dec 12 · 8:00 AM", iso: "" },
  ]);
  useEffect(() => setSlots(nextSlots()), []);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const sunY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 220]);
  const sunO = useTransform(scrollYProgress, [0, 0.8], [1, 0.2]);
  const cardY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -80]);
  const textO = useTransform(scrollYProgress, [0, 0.6], [1, 0]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 60]);

  const mx = useMotionValue(0), my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 20 }), sy = useSpring(my, { stiffness: 60, damping: 20 });
  const rx = useSpring(0, { stiffness: 150, damping: 18 }), ry = useSpring(0, { stiffness: 150, damping: 18 });
  const glareX = useMotionValue(50);
  const glare = useTransform(glareX, (v) => `radial-gradient(400px circle at ${v}% 0%, rgba(255,255,255,.7), transparent 50%)`);
  const onMove = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width - 0.5) * 48);
    my.set(((e.clientY - r.top) / r.height - 0.5) * 32);
  };
  const onCard = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * 12); rx.set(-(py - 0.5) * 10); glareX.set(px * 100);
  };
  const offCard = () => { rx.set(0); ry.set(0); };

  return (
    <section ref={ref} onPointerMove={onMove} className="grain relative isolate overflow-hidden pt-[72px]">
      <motion.div aria-hidden className="absolute inset-0 -z-20" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}
        style={{ background: "linear-gradient(180deg,#D6E8FF 0%,#EAF3FF 38%,#F6FAFF 62%,#FFFFFF 100%)" }} />
      <SunShader className="sun-gl pointer-events-none absolute inset-0 -z-10 h-full w-full" progress={scrollYProgress} anchor={sunAnchor} />
      <motion.div aria-hidden style={{ y: sunY, opacity: sunO }} className="sun-css absolute right-[-260px] top-[300px] -z-10 md:right-[-60px] md:top-[60px]">
        <motion.div style={{ x: sx, y: sy }}>
          <motion.div initial={reduce ? false : { y: 80, scale: 0.85, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} transition={{ duration: 1.4, ease: EASE, delay: 0.1 }}>
            <div className="h-[560px] w-[560px] rounded-full md:h-[780px] md:w-[780px]" style={{ animation: reduce ? undefined : "breathe 6s ease-in-out infinite", background: "radial-gradient(circle at 50% 50%, #FFF1CC 0%, #FFD98A 9%, rgba(255,198,92,.62) 20%, rgba(255,214,140,.25) 36%, rgba(140,200,255,.30) 52%, transparent 68%)" }} />
          </motion.div>
        </motion.div>
      </motion.div>
      <svg aria-hidden viewBox="0 0 1440 260" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 -z-10 h-[140px] w-full md:h-[240px]">
        <defs>
          <linearGradient id="hz" x1="0" x2="1"><stop offset="0" stopColor="#2F6BFF" stopOpacity="0" /><stop offset=".35" stopColor="#2F6BFF" stopOpacity=".7" /><stop offset=".7" stopColor="#8CC8FF" /><stop offset="1" stopColor="#FFC65C" stopOpacity="0" /></linearGradient>
        </defs>
        <path d="M0 60 Q720 300 1440 60 L1440 260 L0 260 Z" fill="#fff" />
        <motion.path d="M0 60 Q720 300 1440 60" fill="none" stroke="url(#hz)" strokeWidth="1.5" vectorEffect="non-scaling-stroke"
          initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2, ease: [0.65, 0, 0.35, 1], delay: 0.2 }} />
      </svg>

      <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-12 px-5 pb-32 pt-12 md:px-8 md:pb-44 md:pt-20 lg:grid-cols-12 lg:gap-8 lg:pt-24">
        <motion.div style={{ opacity: textO, y: textY }} className="lg:col-span-7">
          <motion.span className="eyebrow !bg-white/70 backdrop-blur" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE, delay: 0.15 }}>
            <span className="pulse-dot" aria-hidden /> Now accepting new patients
          </motion.span>
          <WordReveal as="h1" onLoad delay={0.25} parts={["The", { accent: "bright" }, "side of the dental chair."]}
            className="font-display mt-6 text-[52px] font-medium leading-[0.98] tracking-[-0.035em] text-ink sm:text-[68px] lg:text-[88px]" />
          <motion.p className="mt-7 max-w-[560px] text-[18px] leading-relaxed text-ink-2 md:text-[20px]"
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.65 }}>
            Family dentistry in South Austin with same-week appointments, upfront pricing, and a team that actually explains things. From first teeth to forever crowns.
          </motion.p>
          <motion.div className="mt-9 flex flex-col gap-3 sm:flex-row" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.75 }}>
            <Button href="/contact#book" size="lg" arrow>Book a visit</Button>
            <Button href="/services" size="lg" variant="secondary">See services & prices</Button>
          </motion.div>
          <motion.div className="mt-9 flex items-center gap-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.95 }}>
            <div className="flex -space-x-2.5">
              {["priya", "tom", "sofia", "chris"].map((p) => (
                <Image key={p} src={`/img/team-${p}.jpg`} alt="" width={40} height={40} className="h-10 w-10 rounded-full border-2 border-white object-cover object-top" />
              ))}
            </div>
            <div className="text-[14px] leading-tight">
              <div className="flex gap-0.5 text-sun" aria-hidden>{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}</div>
              <p className="mt-1 text-ink-2"><strong className="font-semibold text-ink">4.9</strong> from 1,200+ Google reviews</p>
            </div>
          </motion.div>
        </motion.div>

        <motion.div style={{ y: cardY }} className="lg:col-span-5 lg:pt-14 [perspective:1200px]">
          <motion.div
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 32, scale: 0.96, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.8 }}
          >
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
                  <motion.li key={i} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, ease: EASE, delay: 1.05 + i * 0.07 }}>
                    <Link href={`/contact?slot=${encodeURIComponent(s.iso)}#book`}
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
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
