"use client";
import { useRef, useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useInView } from "motion/react";
import { Headphones, Sparkles, Wind, Check, Star, ShieldCheck } from "lucide-react";
import { Reveal, WordReveal, Counter, ClipReveal, EASE } from "./motion";
import { Button } from "./Button";
import { INSURERS, TEAM, TESTIMONIALS } from "@/lib/data";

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
