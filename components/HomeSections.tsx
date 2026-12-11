"use client";
import { useRef, useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform, useInView, useMotionValueEvent } from "motion/react";
import { Headphones, Sparkles, Wind, ArrowUpRight, Phone, Check, Star, ShieldCheck } from "lucide-react";
import { Reveal, WordReveal, Counter, ClipReveal, useSpotlight, EASE, useReducedMotion } from "./motion";
import { Button } from "./Button";
import { INSURERS, TEAM, TESTIMONIALS, CLINIC } from "@/lib/data";

/* ───────── Trust bar ───────── */
export function TrustBar() {
  const items = [
    { node: <><Counter to={4.9} decimals={1} /> <Star className="mb-1 inline h-5 w-5 fill-sun text-sun" aria-hidden /></>, label: "Google rating" },
    { node: <>Since <Counter to={2011} duration={1.4} group={false} /></>, label: "in South Austin" },
    { node: <>Same-week</>, label: "appointments" },
    { node: <><Counter to={9} /> PPO plans</>, label: "in-network" },
  ];
  return (
    <section aria-label="Why patients trust us" className="relative -mt-6 pb-8 md:pb-14">
      <div className="mx-auto max-w-[1280px] px-5 md:px-8">
        <ul className="grid grid-cols-2 gap-y-8 md:grid-cols-4">
          {items.map((it, i) => (
            <Reveal as="li" key={i} delay={i * 0.06} className={`px-2 md:px-8 ${i > 0 ? "md:border-l md:border-line" : ""}`}>
              <p className="font-display text-[28px] font-medium tracking-[-0.02em] text-ink md:text-[34px]">{it.node}</p>
              <p className="mt-1 text-[14px] text-ink-2">{it.label}</p>
            </Reveal>
          ))}
        </ul>
        <div className="marquee-wrap marquee-mask mt-12 overflow-hidden border-y border-line py-5">
          <div className="marquee flex w-max gap-14" style={{ ["--dur" as string]: "40s" }}>
            {[...INSURERS, ...INSURERS].map((n, i) => (
              <span key={i} className="font-display whitespace-nowrap text-[20px] font-medium text-ink-2">{n}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────── No surprises (sticky list) ───────── */
function ComfortVisual({ active }: { active: boolean }) {
  const rows = [
    { icon: <Sparkles className="h-4 w-4" />, label: "Numbing gel before injections" },
    { icon: <Headphones className="h-4 w-4" />, label: "Noise-cancelling headphones" },
    { icon: <Wind className="h-4 w-4" />, label: "Nitrous oxide on request" },
  ];
  const [on, setOn] = useState([false, false, false]);
  useEffect(() => {
    if (!active) return;
    const ts = rows.map((_, i) => setTimeout(() => setOn((o) => o.map((v, j) => (j === i ? true : v))), 250 + i * 220));
    return () => ts.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);
  return (
    <div className="rounded-[24px] border border-line bg-white p-5 shadow-card md:p-6">
      <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-ink-2">Your comfort settings</p>
      <ul className="mt-4 space-y-2">
        {rows.map((r, i) => (
          <li key={i}>
            <button type="button" role="switch" aria-checked={on[i]} onClick={() => setOn((o) => o.map((v, j) => (j === i ? !v : v)))}
              className="flex w-full items-center justify-between rounded-2xl bg-sky-bg px-4 py-3 text-left">
              <span className="flex items-center gap-3 text-[15px] font-medium text-ink"><span className="grid h-8 w-8 place-items-center rounded-lg bg-white text-brand">{r.icon}</span>{r.label}</span>
              <span className={`relative h-7 w-12 rounded-full transition-colors duration-300 ${on[i] ? "bg-brand" : "bg-line"}`}>
                <motion.span layout transition={{ type: "spring", stiffness: 500, damping: 30 }} className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow ${on[i] ? "right-1" : "left-1"}`} />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function EstimateVisual({ active }: { active: boolean }) {
  const lines = [["Same-day ceramic crown", "$1,180"], ["Insurance (Delta Dental PPO)", "−$708"]];
  return (
    <div className="rounded-[24px] border border-line bg-white p-5 shadow-card md:p-6">
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-ink-2">Treatment estimate</p>
        <span className="rounded-full bg-[#E7F7EC] px-2.5 py-1 text-[12px] font-semibold text-ok">Before we start</span>
      </div>
      <ul className="mt-4 divide-y divide-line">
        {lines.map(([a, b], i) => (
          <motion.li key={a} className="flex justify-between py-3 text-[15px]" initial={{ opacity: 0, y: 8 }} animate={active ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.2 + i * 0.12, duration: 0.6, ease: EASE }}>
            <span className="text-ink-2">{a}</span><span className="font-semibold tabular-nums text-ink">{b}</span>
          </motion.li>
        ))}
      </ul>
      <motion.div className="mt-2 flex items-end justify-between rounded-2xl bg-sky-bg px-4 py-4" initial={{ opacity: 0 }} animate={active ? { opacity: 1 } : {}} transition={{ delay: 0.5, duration: 0.6 }}>
        <span className="text-[15px] font-semibold text-ink">You pay</span>
        <span className="font-display text-[34px] font-medium leading-none text-brand">{active ? <Counter to={472} prefix="$" /> : "$0"}</span>
      </motion.div>
    </div>
  );
}

function XrayVisual({ active }: { active: boolean }) {
  return (
    <div className="relative overflow-hidden rounded-[24px] border border-line bg-[#0B1A33] p-5 shadow-card md:p-6">
      <svg viewBox="0 0 360 180" className="w-full" aria-hidden>
        <defs><radialGradient id="xr" cx="50%" cy="40%" r="70%"><stop offset="0" stopColor="#1B3563" /><stop offset="1" stopColor="#0B1A33" /></radialGradient></defs>
        <rect width="360" height="180" rx="14" fill="url(#xr)" />
        {Array.from({ length: 7 }).map((_, i) => {
          const x = 30 + i * 46;
          return <path key={i} d={`M${x} 40 q18 -14 36 0 l-4 54 q-6 30 -10 46 h-8 q-4 -16 -10 -46 Z`} fill="#CFE2FF" opacity={0.18 + (i % 2) * 0.06} stroke="#E8F1FF" strokeOpacity=".35" />;
        })}
      </svg>
      <motion.div className="absolute left-[22%] top-[30%]" initial={{ scale: 0, opacity: 0 }} animate={active ? { scale: 1, opacity: 1 } : {}} transition={{ type: "spring", stiffness: 300, damping: 18, delay: 0.3 }}>
        <span className="relative block h-5 w-5 rounded-full border-2 border-sun">
          <span className="absolute inset-0 rounded-full border-2 border-sun" style={{ animation: "ring 1.8s ease-out infinite" }} />
        </span>
      </motion.div>
      <motion.div className="absolute bottom-5 right-5 max-w-[230px] rounded-2xl bg-white p-3.5 text-[13.5px] leading-snug text-ink shadow-lift md:bottom-6 md:right-6"
        initial={{ opacity: 0, y: 10 }} animate={active ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.55, duration: 0.6, ease: EASE }}>
        <span className="font-semibold">Dr. Okafor:</span> Small cavity, upper left. No rush, let’s watch it at your next visit.
      </motion.div>
    </div>
  );
}

const FEARS = [
  { n: "01", fear: "“It’s going to hurt.”", fix: "Gentle by default. Numbing gel before every injection, noise-cancelling headphones at every chair, and nitrous on request.", V: ComfortVisual },
  { n: "02", fear: "“The bill will be a surprise.”", fix: "You see the price before we start. Every treatment plan comes with an itemized estimate and exactly what your insurance covers.", V: EstimateVisual },
  { n: "03", fear: "“I’ll get a lecture.”", fix: "No guilt, no judgment. We show you your X-rays on a screen, explain what we see, and let you decide.", V: XrayVisual },
];

function FearItem({ f, i }: { f: (typeof FEARS)[number]; i: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.55 });
  const seen = useInView(ref, { once: true, amount: 0.4 });
  return (
    <div ref={ref} className="grid gap-6 py-10 md:py-16 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-10">
      <div>
        <span aria-hidden className={`font-display block text-[64px] font-medium leading-none transition-colors duration-700 md:text-[96px] ${inView ? "text-brand" : "text-[#7F93B3]"}`}>{f.n}</span>
        <h3 className="font-display mt-4 text-[28px] font-medium tracking-[-0.02em] text-ink md:text-[32px]">{f.fear}</h3>
        <p className="mt-3 max-w-md text-[17px] leading-relaxed text-ink-2">{f.fix}</p>
      </div>
      <Reveal y={40} delay={0.05 * i}><f.V active={seen} /></Reveal>
    </div>
  );
}

export function NoSurprises() {
  return (
    <section className="py-20 md:py-32">
      <div className="mx-auto grid max-w-[1280px] gap-6 px-5 md:px-8 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-32">
            <Reveal><span className="eyebrow">Why patients switch to us</span></Reveal>
            <WordReveal parts={["Everything you dread about the dentist,", { accent: "fixed." }]} className="font-display mt-5 text-[40px] font-medium leading-[1.04] tracking-[-0.03em] md:text-[52px]" />
            <Reveal delay={0.15}><p className="mt-5 max-w-sm text-[17px] leading-relaxed text-ink-2">Most of our new patients haven’t seen a dentist in years. Here’s why they stay.</p></Reveal>
          </div>
        </div>
        <div className="divide-y divide-line lg:col-span-8">
          {FEARS.map((f, i) => <FearItem key={f.n} f={f} i={i} />)}
        </div>
      </div>
    </section>
  );
}

/* ───────── Services bento ───────── */
function ScanArt() {
  return (
    <svg viewBox="0 0 240 120" className="h-full w-full" aria-hidden>
      <path d="M20 100 Q120 -20 220 100" fill="none" stroke="#C9DBF5" strokeWidth="14" strokeLinecap="round" strokeDasharray="1 22" />
      <path d="M20 100 Q120 -20 220 100" fill="none" stroke="#E3F1FF" strokeWidth="2" />
      <rect x="0" y="0" width="4" height="120" fill="url(#scanG)" className="scanline" />
      <defs><linearGradient id="scanG" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#2F6BFF" stopOpacity="0" /><stop offset=".5" stopColor="#2F6BFF" /><stop offset="1" stopColor="#2F6BFF" stopOpacity="0" /></linearGradient></defs>
      <style>{`.scanline{animation:scan 3.2s cubic-bezier(.65,0,.35,1) infinite alternate}@keyframes scan{from{transform:translateX(16px)}to{transform:translateX(220px)}}`}</style>
    </svg>
  );
}
function ShadeArt() {
  const shades = ["#F3EBD9", "#F6F0E2", "#F9F5EC", "#FCFAF5", "#FFFFFF"];
  return (
    <div className="flex h-full items-end gap-2" aria-hidden>
      {shades.map((c, i) => (
        <div key={i} className="shade flex-1 rounded-t-[14px] border border-line" style={{ background: c, height: `${40 + i * 12}%`, animationDelay: `${i * 0.12}s` }} />
      ))}
      <style>{`.shade{transform-origin:bottom;animation:grow 2.8s cubic-bezier(.16,1,.3,1) infinite alternate}@keyframes grow{from{transform:scaleY(.6)}to{transform:scaleY(1)}}`}</style>
    </div>
  );
}
function StarsArt() {
  return (
    <div className="relative h-full" aria-hidden>
      {[[12, 20, 22], [60, 8, 14], [80, 52, 18], [30, 60, 12], [50, 34, 26]].map(([l, t, s], i) => (
        <Star key={i} className="twinkle absolute fill-sun text-sun" style={{ left: `${l}%`, top: `${t}%`, width: s, height: s, animationDelay: `${i * 0.4}s` }} />
      ))}
      <style>{`.twinkle{animation:tw 2.4s ease-in-out infinite}@keyframes tw{0%,100%{opacity:.35;transform:scale(.8) rotate(0)}50%{opacity:1;transform:scale(1.1) rotate(18deg)}}`}</style>
    </div>
  );
}
function AlignerArt() {
  return (
    <svg viewBox="0 0 200 120" className="h-full w-full" aria-hidden>
      <g className="aligner" style={{ transformOrigin: "100px 70px" }}>
        <path d="M30 90 Q30 20 100 20 Q170 20 170 90" fill="none" stroke="#8CC8FF" strokeWidth="18" strokeLinecap="round" opacity=".35" />
        <path d="M30 90 Q30 20 100 20 Q170 20 170 90" fill="none" stroke="#2F6BFF" strokeWidth="1.5" strokeDasharray="10 6" />
      </g>
      <style>{`.aligner{animation:al 6s ease-in-out infinite}@keyframes al{0%,100%{transform:rotateX(0) rotate(-3deg)}50%{transform:rotate(3deg) scale(1.03)}}`}</style>
    </svg>
  );
}
function CrownArt() {
  return (
    <svg viewBox="0 0 120 120" className="h-full w-full" aria-hidden>
      <path d="M30 50 q0 -26 30 -26 q30 0 30 26 l-4 30 q-3 16 -8 26 q-6 -10 -8 -24 h-20 q-2 14 -8 24 q-5 -10 -8 -26 Z" fill="#fff" stroke="#2F6BFF" strokeWidth="1.5" className="crown" />
      <style>{`.crown{stroke-dasharray:320;animation:dr 3.6s cubic-bezier(.65,0,.35,1) infinite alternate}@keyframes dr{from{stroke-dashoffset:320}to{stroke-dashoffset:0}}`}</style>
    </svg>
  );
}

type Tile = { title: string; desc: string; price: string; href: string; span: string; art: React.ReactNode; dark?: boolean };
const TILES: Tile[] = [
  { title: "Preventive care", desc: "Cleanings, exams, and digital X-rays with 80% less radiation.", price: "$0 with most insurance · $149 without", href: "/services#preventive", span: "md:col-span-2 md:row-span-2", art: <ScanArt /> },
  { title: "Kids’ dentistry", desc: "First visits by age one. Treasure chest guaranteed.", price: "From $89", href: "/services#kids", span: "", art: <StarsArt /> },
  { title: "Teeth whitening", desc: "Up to 8 shades brighter in one 90-minute visit.", price: "From $349", href: "/services#cosmetic", span: "", art: <ShadeArt /> },
  { title: "Invisalign", desc: "Clear aligners, planned with a 3D scan you can see before you start.", price: "From $3,900 · or $99/mo", href: "/services#invisalign", span: "md:col-span-2", art: <AlignerArt /> },
  { title: "Implants & crowns", desc: "Same-day crowns, designed and milled while you wait.", price: "From $1,180", href: "/services#restorative", span: "", art: <CrownArt /> },
  { title: "Emergency care", desc: "Toothache at 7 AM? Same-day slots held every morning.", price: `Call ${CLINIC.phone}`, href: `tel:${CLINIC.tel}`, span: "", dark: true, art: null },
];

function BentoCard({ t, i }: { t: Tile; i: number }) {
  const ref = useSpotlight<HTMLAnchorElement>();
  const big = t.span.includes("row-span-2");
  return (
    <Reveal delay={i * 0.07} y={24} className={`${t.span}`}>
      <a ref={ref} href={t.href}
        className={`spot group flex h-full flex-col overflow-hidden rounded-[28px] border p-6 transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] hover:-translate-y-1 md:p-7 ${t.dark ? "on-dark border-transparent bg-navy text-white" : "border-line bg-white"}`}>
        {t.dark ? (
          <div className="relative mb-6 grid h-14 w-14 place-items-center rounded-2xl bg-white/10">
            <span className="absolute inset-0 rounded-2xl border border-sky/50" style={{ animation: "ring 2s ease-out infinite" }} />
            <Phone className="h-6 w-6 text-sky" aria-hidden />
          </div>
        ) : (
          <div className={`mb-6 ${big ? "h-40 md:min-h-64 md:flex-1" : "h-24"} rounded-2xl bg-sky-bg p-4`}>{t.art}</div>
        )}
        <div className={big ? "" : "mt-auto"}>
          <h3 className={`font-display font-medium tracking-[-0.02em] ${big ? "text-[30px] md:text-[38px]" : "text-[24px]"}`}>{t.title}</h3>
          <p className={`mt-2 text-[15.5px] leading-relaxed ${t.dark ? "text-white/70" : "text-ink-2"}`}>{t.desc}</p>
          <div className="mt-5 flex items-center justify-between">
            <span className={`text-[14px] font-semibold ${t.dark ? "text-sky" : "text-brand"}`}>{t.price}</span>
            <span className={`grid h-9 w-9 place-items-center rounded-full transition-all duration-300 group-hover:rotate-45 ${t.dark ? "bg-white/10" : "bg-sky-soft text-brand"}`}><ArrowUpRight className="h-4 w-4" aria-hidden /></span>
          </div>
        </div>
      </a>
    </Reveal>
  );
}

export function ServicesBento() {
  return (
    <section className="bg-sky-bg py-20 md:py-32">
      <div className="mx-auto max-w-[1360px] px-5 md:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <Reveal><span className="eyebrow !bg-white">Services</span></Reveal>
            <WordReveal parts={["Care for every", { accent: "smile" }, "in the family."]} className="font-display mt-5 max-w-2xl text-[40px] font-medium leading-[1.04] tracking-[-0.03em] md:text-[60px]" />
          </div>
          <Reveal delay={0.1} className="max-w-sm">
            <p className="text-[17px] leading-relaxed text-ink-2">From toddler check-ups to full smile makeovers, all under one roof, with prices you see up front.</p>
            <Link href="/services" className="link-underline mt-4 inline-block text-[15px] font-semibold text-brand">View all services & prices →</Link>
          </Reveal>
        </div>
        <div className="mt-12 grid auto-rows-[minmax(260px,auto)] grid-cols-1 gap-4 md:mt-16 md:grid-cols-4">
          {TILES.map((t, i) => <BentoCard key={t.title} t={t} i={i} />)}
          <Reveal delay={0.45} y={24} className="md:col-span-2">
            <Link href="/contact#book" className="group relative flex h-full flex-col justify-between overflow-hidden rounded-[28px] p-7 text-white md:p-8" style={{ background: "linear-gradient(135deg,#1D4ED8 0%,#2F6BFF 55%,#7DBBFF 100%)" }}>
              <div aria-hidden className="absolute -right-16 -top-24 h-72 w-72 rounded-full transition-transform duration-700 group-hover:scale-110" style={{ background: "radial-gradient(circle,#FFE3A3 0%,rgba(255,198,92,.45) 30%,transparent 65%)" }} />
              <p className="relative text-[14px] font-semibold text-white/80">Not sure what you need?</p>
              <div className="relative mt-10 flex items-end justify-between gap-6">
                <p className="font-display max-w-sm text-[30px] font-medium leading-[1.08] tracking-[-0.02em] md:text-[36px]">Start with a checkup. We’ll take it from there.</p>
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white text-brand transition-transform duration-300 group-hover:rotate-45"><ArrowUpRight className="h-5 w-5" aria-hidden /></span>
              </div>
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ───────── First visit timeline (pinned on desktop) ───────── */
const STEPS = [
  { t: "0:00", title: "Warm welcome", body: "Skip the clipboard. Your forms are done online before you arrive, and the coffee’s already on." },
  { t: "0:10", title: "Digital X-rays & 3D scan", body: "Quick, comfortable, and you see everything on screen as it happens." },
  { t: "0:25", title: "Gentle cleaning", body: "By a hygienist who checks in with you, not just checks off a list." },
  { t: "0:50", title: "Your plan, explained", body: "Your dentist walks you through findings and exact prices. No pressure, no upsell." },
  { t: "1:00", title: "Done", body: "Book your next visit on the way out, or from your phone later. That’s it." },
];

export function FirstVisit() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [active, setActive] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => setActive(Math.min(STEPS.length - 1, Math.floor(v * STEPS.length * 0.999))));
  const fill = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <section className="relative">
      {/* Desktop pinned version (static list when reduced motion is on) */}
      <div ref={ref} className={reduce ? "hidden" : "hidden h-[300vh] lg:block"}>
        <div className="sticky top-0 flex h-screen items-center">
          <div className="mx-auto w-full max-w-[1280px] px-8">
            <div className="grid grid-cols-12 items-end gap-10">
              <div className="col-span-6">
                <span className="eyebrow">Your first visit</span>
                <h2 className="font-display mt-5 text-[60px] font-medium leading-[1.02] tracking-[-0.03em]">Your first visit, <span className="accent">minute by minute.</span></h2>
              </div>
              <p className="col-span-5 col-start-8 text-[17px] leading-relaxed text-ink-2">Nervous? Totally normal. Here’s exactly what happens, so there are no surprises.</p>
            </div>
            <div className="relative mt-20">
              <div className="h-[2px] w-full rounded bg-line" />
              <motion.div className="absolute left-0 top-0 h-[2px] rounded" style={{ width: fill, background: "linear-gradient(90deg,#1D4ED8,#2F6BFF,#8CC8FF)" }} />
              <div className="absolute inset-x-0 -top-[9px] flex justify-between">
                {STEPS.map((s, i) => (
                  <div key={s.t} className="flex flex-col items-center" style={{ width: 0 }}>
                    <span className={`block h-5 w-5 rounded-full border-2 transition-all duration-500 ${i <= active ? "border-brand bg-brand shadow-[0_0_0_6px_rgba(47,107,255,.15)]" : "border-line bg-white"}`} />
                    <span className={`mt-4 whitespace-nowrap font-mono text-[13px] transition-colors ${i <= active ? "text-brand" : "text-ink-2/60"}`}>{s.t}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative mt-24 grid grid-cols-12 gap-10">
              <div className="col-span-7 col-start-1 h-[180px]">
                {STEPS.map((s, i) => (
                  <motion.div key={s.t} className="absolute max-w-[640px]" initial={false}
                    animate={{ opacity: active === i ? 1 : 0, y: reduce ? 0 : active === i ? 0 : active > i ? -24 : 24, filter: active === i ? "blur(0px)" : "blur(4px)" }}
                    transition={{ duration: 0.6, ease: EASE }} aria-hidden={active !== i}>
                    <p className="font-display text-[44px] font-medium tracking-[-0.025em]">{s.title}</p>
                    <p className="mt-3 text-[19px] leading-relaxed text-ink-2">{s.body}</p>
                  </motion.div>
                ))}
              </div>
              <div className="col-span-4 col-start-9 flex items-start justify-end">
                <div className="font-display text-[120px] font-medium leading-none tracking-[-0.04em] text-sky-soft">{STEPS[active].t}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Mobile / tablet version */}
      <div className={`px-5 py-20 md:px-8 ${reduce ? "mx-auto max-w-[1280px] lg:py-28" : "lg:hidden"}`}>
        <Reveal><span className="eyebrow">Your first visit</span></Reveal>
        <WordReveal parts={["Your first visit,", { accent: "minute by minute." }]} className="font-display mt-5 text-[40px] font-medium leading-[1.04] tracking-[-0.03em]" />
        <ol className={`relative mt-10 space-y-8 border-l-2 border-line pl-6 ${reduce ? "lg:grid lg:grid-cols-5 lg:gap-6 lg:space-y-0 lg:border-l-0 lg:border-t-2 lg:pl-0 lg:pt-8" : ""}`}>
          {STEPS.map((s, i) => (
            <Reveal as="li" key={s.t} delay={i * 0.04} className="relative">
              <span className={`absolute -left-[33px] top-1 block h-4 w-4 rounded-full border-2 border-brand bg-white ${reduce ? "lg:-top-[42px] lg:left-0" : ""}`} />
              <span className="font-mono text-[13px] text-brand">{s.t}</span>
              <p className="font-display mt-1 text-[24px] font-medium">{s.title}</p>
              <p className="mt-1 text-[16px] leading-relaxed text-ink-2">{s.body}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ───────── Team preview ───────── */
export function TeamPreview() {
  const people = TEAM.slice(0, 3);
  const offsets = ["md:mt-0", "md:mt-16", "md:mt-8"];
  return (
    <section id="team-preview" className="py-20 md:py-32">
      <div className="mx-auto max-w-[1280px] px-5 md:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <Reveal><span className="eyebrow">Our team</span></Reveal>
            <WordReveal parts={["Meet the people behind the", { accent: "chair." }]} className="font-display mt-5 max-w-2xl text-[40px] font-medium leading-[1.04] tracking-[-0.03em] md:text-[60px]" />
          </div>
          <Reveal delay={0.1}><Link href="/about#team" className="link-underline text-[15px] font-semibold text-brand">Meet the whole team →</Link></Reveal>
        </div>
        <div className="-mx-5 mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 md:mx-0 md:mt-16 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0">
          {people.map((p, i) => (
            <figure key={p.slug} className={`group w-[78%] shrink-0 snap-start self-start md:w-auto ${offsets[i]}`}>
              <ClipReveal delay={i * 0.12} className="relative aspect-[4/5] overflow-hidden rounded-[24px] bg-sky-soft">
                <Image src={p.img} alt={`Portrait of ${p.name}`} fill sizes="(min-width: 768px) 33vw, 80vw" className="object-cover object-top transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.04]" />
                <span className="glass absolute bottom-4 left-4 right-4 translate-y-3 rounded-2xl px-4 py-3 text-[14px] font-medium text-ink opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">✦ {p.fact}</span>
              </ClipReveal>
              <figcaption className="mt-4">
                <p className="font-display text-[22px] font-medium tracking-[-0.02em]">{p.name}{p.creds && <span className="text-ink-2">, {p.creds}</span>}</p>
                <p className="text-[15px] text-ink-2">{p.role}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────── Testimonials ───────── */
function TCard({ t }: { t: (typeof TESTIMONIALS)[number] }) {
  return (
    <figure className="w-[340px] shrink-0 rounded-[24px] border border-white bg-white/80 p-6 shadow-soft backdrop-blur md:w-[400px]">
      <div className="flex gap-0.5 text-sun" aria-hidden>{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}</div>
      <blockquote className="mt-4 text-[16.5px] leading-relaxed text-ink">{t.quote}</blockquote>
      <figcaption className="mt-5 text-[14px]"><span className="font-semibold text-ink">{t.name}</span> <span className="text-ink-2">· {t.hood}</span></figcaption>
    </figure>
  );
}

export function Testimonials() {
  const a = TESTIMONIALS.slice(0, 4), b = TESTIMONIALS.slice(4);
  return (
    <section className="overflow-hidden bg-sky-bg py-20 md:py-28">
      <div className="mx-auto max-w-[1280px] px-5 text-center md:px-8">
        <Reveal><span className="eyebrow !bg-white">4.9 from 1,200+ reviews</span></Reveal>
        <WordReveal parts={["Austin is", { accent: "smiling." }]} className="font-display mt-5 text-[40px] font-medium leading-[1.04] tracking-[-0.03em] md:text-[60px]" />
      </div>
      <div className="marquee-wrap marquee-mask mt-12 space-y-4">
        <div className="marquee flex w-max gap-4" style={{ ["--dur" as string]: "60s" }}>{[...a, ...a].map((t, i) => <TCard key={i} t={t} />)}</div>
        <div className="marquee reverse flex w-max gap-4" style={{ ["--dur" as string]: "70s" }}>{[...b, ...b].map((t, i) => <TCard key={i} t={t} />)}</div>
      </div>
    </section>
  );
}

/* ───────── Insurance + membership ───────── */
export function Insurance() {
  return (
    <section className="py-20 md:py-28">
      <div className="mx-auto grid max-w-[1280px] gap-8 px-5 md:px-8 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <Reveal><span className="eyebrow">Insurance</span></Reveal>
          <WordReveal parts={["In-network with most", { accent: "PPO plans." }]} className="font-display mt-5 text-[36px] font-medium leading-[1.05] tracking-[-0.03em] md:text-[48px]" />
          <Reveal delay={0.1}><p className="mt-4 max-w-lg text-[17px] leading-relaxed text-ink-2">Send us your plan and our patient coordinator will confirm your coverage before your visit. No surprises, remember?</p></Reveal>
          <ul className="mt-8 flex flex-wrap gap-2.5">
            {INSURERS.map((n, i) => (
              <Reveal as="li" key={n} delay={0.03 * i} y={10}>
                <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-[14.5px] font-medium text-ink"><Check className="h-3.5 w-3.5 text-ok" aria-hidden />{n}</span>
              </Reveal>
            ))}
          </ul>
        </div>
        <Reveal delay={0.15} className="lg:col-span-5">
          <div className="on-dark relative overflow-hidden rounded-[28px] bg-navy p-7 text-white md:p-9">
            <div aria-hidden className="absolute -right-24 -top-24 h-72 w-72 rounded-full" style={{ background: "radial-gradient(circle,#FFC65C66,transparent 65%)" }} />
            <div className="relative">
              <p className="flex items-center gap-2 text-[14px] font-semibold text-sky"><ShieldCheck className="h-4 w-4" aria-hidden /> No insurance? No problem.</p>
              <p className="font-display mt-4 text-[30px] font-medium tracking-[-0.02em]">Brightside Membership</p>
              <p className="mt-1"><span className="font-display text-[56px] font-medium leading-none">$29</span><span className="text-white/60"> /month</span></p>
              <ul className="mt-6 space-y-2.5 text-[15.5px] text-white/80">
                {["Two cleanings & exams a year", "All routine X-rays included", "15% off every other treatment", "No deductibles, no waiting periods"].map((x) => (
                  <li key={x} className="flex gap-2.5"><Check className="mt-0.5 h-4 w-4 shrink-0 text-sky" aria-hidden />{x}</li>
                ))}
              </ul>
              <Button href="/contact#book" variant="light" className="mt-8" arrow>Join & book</Button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
