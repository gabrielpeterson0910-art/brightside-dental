"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform, AnimatePresence, useMotionValueEvent, type MotionValue } from "motion/react";
import { X } from "lucide-react";
import { TEAM, type Person } from "@/lib/data";
import { Reveal, ClipReveal, Counter, WordReveal, EASE, useReducedMotion } from "./motion";
import SunShader from "./SunShader";

const aboutSun = (w: number, h: number): [number, number, number] => [w / 2, h * 0.42 + 380, w >= 768 ? 537 : 420];

/* ───────── Manifesto: words light up as you scroll ───────── */
function Word({ w, i, total, progress, accent }: { w: string; i: number; total: number; progress: MotionValue<number>; accent: boolean }) {
  const start = i / total, end = start + 1 / total;
  const o = useTransform(progress, [start, end], [0.18, 1]);
  return <motion.span style={{ opacity: o }} className={accent ? "accent" : undefined}>{w} </motion.span>;
}

export function Manifesto() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const plain = "We started Brightside because going to the dentist".split(" ");
  const acc = "shouldn’t feel like a punishment.".split(" ");
  const words = [...plain.map((w) => ({ w, a: false })), ...acc.map((w) => ({ w, a: true }))];
  // the sun climbs as the sentence lights up
  const rise = useMemo(() => ({ get: () => 0.55 - scrollYProgress.get() * 0.75 }), [scrollYProgress]);
  return (
    <section className="grain relative isolate overflow-hidden pt-[72px]">
      <div aria-hidden className="absolute inset-0 -z-20" style={{ background: "linear-gradient(180deg,#DCEBFF 0%,#F1F7FF 55%,#FFFFFF 100%)" }} />
      <SunShader className="sun-gl pointer-events-none absolute inset-0 -z-10 h-full w-full" progress={rise} anchor={aboutSun} />
      <motion.div aria-hidden className="sun-css absolute left-1/2 top-[42%] -z-10 h-[760px] w-[760px] -translate-x-1/2 rounded-full"
        initial={reduce ? false : { opacity: 0, y: 80 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.4, ease: EASE }}
        style={{ background: "radial-gradient(circle, #FFF1CC 0%, rgba(255,198,92,.45) 16%, rgba(140,200,255,.25) 42%, transparent 66%)" }} />
      <div className="mx-auto max-w-[1280px] px-5 pb-24 pt-16 md:px-8 md:pb-36 md:pt-24">
        <motion.span className="eyebrow !bg-white/70" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }}>About Brightside</motion.span>
        <div ref={ref}>
          <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: EASE, delay: 0.1 }}
            className="font-display mt-8 max-w-5xl text-[44px] font-medium leading-[1.04] tracking-[-0.035em] md:text-[84px]">
            {reduce ? words.map((x, i) => <span key={i} className={x.a ? "accent" : undefined}>{x.w} </span>)
              : words.map((x, i) => <Word key={i} w={x.w} i={i} total={words.length} progress={scrollYProgress} accent={x.a} />)}
          </motion.h1>
        </div>
      </div>
    </section>
  );
}

/* ───────── Story ───────── */
export function Story() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  const stats = [
    { n: 15, s: " years", l: "caring for South Austin" },
    { n: 11000, s: "+", l: "patients and counting" },
    { n: 9, s: " chairs", l: "including a kids’ suite" },
    { n: 4.9, s: "★", l: "average Google rating", d: 1 },
  ];
  return (
    <section className="py-16 md:py-28">
      <div className="mx-auto grid max-w-[1280px] gap-10 px-5 md:px-8 lg:grid-cols-12 lg:items-center lg:gap-16">
        <div ref={ref} className="lg:col-span-6">
          <ClipReveal className="relative aspect-[4/3] overflow-hidden rounded-[32px] bg-sky-soft">
            <motion.div style={{ y }} className="absolute inset-[-8%]">
              <Image src="/img/space-exterior.jpg" alt="The Brightside Dental building on South Lamar, white brick with a live oak tree out front" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
            </motion.div>
          </ClipReveal>
        </div>
        <div className="lg:col-span-6">
          <Reveal><span className="eyebrow">Our story</span></Reveal>
          <WordReveal parts={["Two chairs, one rule:", { accent: "treat everyone like a neighbor." }]} className="font-display mt-5 text-[36px] font-medium leading-[1.06] tracking-[-0.03em] md:text-[48px]" />
          <Reveal delay={0.1}>
            <p className="mt-6 text-[17px] leading-relaxed text-ink-2">Dr. Maya Okafor opened Brightside in 2011 with two chairs on South Lamar and a simple idea: people avoid the dentist because it hurts, it’s expensive in ways nobody explains, and it makes them feel judged. Fix those three things and people come back.</p>
            <p className="mt-4 text-[17px] leading-relaxed text-ink-2">Fifteen years later we have nine chairs, a pediatric suite, and the same rule.</p>
          </Reveal>
          <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-line pt-8">
            {stats.map((s, i) => (
              <Reveal key={s.l} delay={i * 0.06}>
                <dt className="sr-only">{s.l}</dt>
                <dd className="font-display text-[40px] font-medium leading-none tracking-[-0.03em] text-ink md:text-[48px]"><Counter to={s.n} decimals={s.d ?? 0} suffix={s.s} /></dd>
                <dd className="mt-2 text-[14px] text-ink-2">{s.l}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

/* ───────── Team grid + modal ───────── */
function PersonModal({ p, onClose }: { p: Person | null; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!p) return;
    closeRef.current?.focus();
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k); window.__lenis?.stop();
    return () => { window.removeEventListener("keydown", k); window.__lenis?.start(); };
  }, [p, onClose]);
  return (
    <AnimatePresence>
      {p && (
        <motion.div className="fixed inset-0 z-[70] grid place-items-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-ink/40 backdrop-blur-sm" onClick={onClose} />
          <motion.div role="dialog" aria-modal="true" aria-labelledby="pm-title" className="relative grid w-full max-w-[820px] overflow-hidden rounded-[32px] bg-white shadow-2xl md:grid-cols-2"
            initial={{ y: 40, scale: 0.96, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} exit={{ y: 20, scale: 0.98, opacity: 0 }} transition={{ duration: 0.5, ease: EASE }}>
            <div className="relative aspect-[4/3] bg-sky-soft md:aspect-auto">
              <Image src={p.img} alt={`Portrait of ${p.name}`} fill sizes="400px" className="object-cover object-top" />
            </div>
            <div className="flex flex-col p-7 md:p-9">
              <button ref={closeRef} onClick={onClose} aria-label="Close" className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-white/90 shadow-soft"><X className="h-5 w-5" /></button>
              <p className="text-[14px] font-semibold text-brand">{p.role}</p>
              <h2 id="pm-title" className="font-display mt-2 text-[34px] font-medium leading-tight tracking-[-0.025em]">{p.name}{p.creds && <span className="text-ink-2">, {p.creds}</span>}</h2>
              <p className="mt-4 text-[16.5px] leading-relaxed text-ink-2">{p.bio}</p>
              <p className="mt-auto pt-8 text-[15px] text-ink"><span className="mr-2 text-sun">✦</span>{p.fact}</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function TeamGrid() {
  const [sel, setSel] = useState<Person | null>(null);
  const shift = ["", "lg:mt-16", "lg:mt-6", "lg:mt-24"];
  return (
    <section id="team" className="scroll-mt-20 bg-sky-bg py-20 md:py-32">
      <div className="mx-auto max-w-[1280px] px-5 md:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <Reveal><span className="eyebrow !bg-white">The team</span></Reveal>
            <WordReveal parts={["Good people,", { accent: "gentle hands."}]} className="font-display mt-5 text-[40px] font-medium leading-[1.04] tracking-[-0.03em] md:text-[60px]" />
          </div>
          <Reveal delay={0.1}><p className="max-w-sm text-[17px] leading-relaxed text-ink-2">Three dentists, two hygienists, a front desk that answers the phone, and one very good dog.</p></Reveal>
        </div>
        <ul className="mt-14 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
          {TEAM.map((p, i) => (
            <li key={p.slug} className={shift[i % 4]}>
              <button type="button" onClick={() => setSel(p)} className="group block w-full text-left" aria-label={`Read more about ${p.name}`}>
                <ClipReveal delay={(i % 4) * 0.1} className="relative aspect-[4/5] overflow-hidden rounded-[24px] bg-sky-soft">
                  <Image src={p.img} alt="" fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover object-top transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.05]" />
                  <span className="glass absolute inset-x-3 bottom-3 hidden translate-y-3 rounded-2xl px-3.5 py-2.5 text-[13.5px] font-medium text-ink opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 md:block">✦ {p.fact}</span>
                </ClipReveal>
                <div className="mt-4 overflow-hidden">
                  <p className="font-display text-[19px] font-medium tracking-[-0.015em] md:text-[21px]">{p.name}</p>
                  <div className="relative h-5 overflow-hidden text-[14px]">
                    <span className="absolute inset-0 text-ink-2 transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:-translate-y-full">{p.role}</span>
                    <span className="absolute inset-0 translate-y-full font-semibold text-brand transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-y-0">Read bio →</span>
                  </div>
                </div>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <PersonModal p={sel} onClose={() => setSel(null)} />
    </section>
  );
}

/* ───────── Values (pinned on desktop) ───────── */
const VALUES = [
  { t: "Gentle first.", d: "Comfort isn’t an upgrade. Numbing gel, headphones, and a stop signal are standard in every chair." },
  { t: "Prices up front.", d: "An itemized estimate before any treatment. If something changes, we stop and ask." },
  { t: "Explain everything.", d: "You see what we see. Every X-ray, every scan, in plain English." },
  { t: "Neighbors, not numbers.", d: "We schedule enough time to actually talk. Nobody gets rushed out of the chair." },
];

export function Values() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [i, setI] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => setI(Math.min(VALUES.length - 1, Math.floor(v * VALUES.length * 0.999))));
  return (
    <section>
      <div ref={ref} className={reduce ? "hidden" : "hidden h-[240vh] lg:block"}>
        <div className="sticky top-0 flex h-screen items-center overflow-hidden">
          <div className="mx-auto grid w-full max-w-[1280px] grid-cols-12 items-center gap-10 px-8">
            <div className="col-span-4">
              <span className="eyebrow">What we believe</span>
              <ol className="mt-10 space-y-3">
                {VALUES.map((v, j) => (
                  <li key={v.t} className={`flex items-center gap-4 text-[15px] font-semibold transition-colors duration-500 ${j === i ? "text-ink" : "text-ink-2/50"}`}>
                    <span className="relative h-[2px] w-10 overflow-hidden rounded bg-line"><motion.span className="absolute inset-0 origin-left bg-brand" animate={{ scaleX: j <= i ? 1 : 0 }} transition={{ duration: 0.5, ease: EASE }} /></span>
                    0{j + 1}
                  </li>
                ))}
              </ol>
            </div>
            <div className="relative col-span-8 h-[320px]">
              {VALUES.map((v, j) => (
                <motion.div key={v.t} className="absolute inset-0" initial={false} aria-hidden={j !== i}
                  animate={{ opacity: j === i ? 1 : 0, y: reduce ? 0 : j === i ? 0 : j < i ? -60 : 60, filter: j === i ? "blur(0px)" : "blur(8px)" }} transition={{ duration: 0.7, ease: EASE }}>
                  <p className="font-display text-[96px] font-medium leading-[0.95] tracking-[-0.04em]">{v.t.split(" ").slice(0, -1).join(" ")} <span className="accent">{v.t.split(" ").slice(-1)}</span></p>
                  <p className="mt-6 max-w-xl text-[20px] leading-relaxed text-ink-2">{v.d}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className={`px-5 py-20 md:px-8 ${reduce ? "mx-auto max-w-[1280px] lg:py-28" : "lg:hidden"}`}>
        <Reveal><span className="eyebrow">What we believe</span></Reveal>
        <ul className={`mt-8 divide-y divide-line border-y border-line ${reduce ? "lg:grid lg:grid-cols-4 lg:gap-8 lg:divide-y-0" : ""}`}>
          {VALUES.map((v, j) => (
            <Reveal as="li" key={v.t} delay={j * 0.05} className="py-7">
              <p className="font-display text-[34px] font-medium leading-tight tracking-[-0.03em]">{v.t}</p>
              <p className="mt-2 text-[16px] leading-relaxed text-ink-2">{v.d}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────── The space ───────── */
const SPACE = [
  { img: "/img/space-room.jpg", alt: "Treatment room with a painted sky ceiling above the dental chair", cap: "Ceiling skies in every room, so you have something better to look at.", span: "md:col-span-7" },
  { img: "/img/space-kids.jpg", alt: "Kids’ dental room with a cloud and sun mural and a treasure chest", cap: "The kids’ suite. Yes, there’s a treasure chest.", span: "md:col-span-5 md:row-span-2" },
  { img: "/img/space-scanner.jpg", alt: "Intraoral 3D scanner next to a monitor showing a 3D tooth scan", cap: "3D scans instead of goopy molds.", span: "md:col-span-3" },
  { img: "/img/space-consult.jpg", alt: "Dentist showing a smiling patient her X-ray on a tablet", cap: "Every X-ray, explained on screen.", span: "md:col-span-4" },
  { img: "/img/space-reception.jpg", alt: "Bright reception and lounge with light blue armchairs and big windows", cap: "A lobby that feels like a living room. The coffee is good, we checked.", span: "md:col-span-7" },
];

export function Space() {
  return (
    <section className="py-20 md:py-32">
      <div className="mx-auto max-w-[1360px] px-5 md:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <Reveal><span className="eyebrow">The space</span></Reveal>
            <WordReveal parts={["Designed to feel", { accent: "nothing like a clinic." }]} className="font-display mt-5 max-w-3xl text-[40px] font-medium leading-[1.04] tracking-[-0.03em] md:text-[60px]" />
          </div>
          <Reveal delay={0.1}><p className="max-w-sm text-[17px] leading-relaxed text-ink-2">Daylight, soft colors, and quiet equipment. Come by for a tour any weekday.</p></Reveal>
        </div>
        <div className="mt-14 grid grid-cols-1 gap-4 md:auto-rows-[260px] md:grid-cols-12">
          {SPACE.map((s, i) => (
            <figure key={s.img} className={`group relative ${s.span}`}>
              <ClipReveal delay={i * 0.08} className="relative h-[320px] overflow-hidden rounded-[24px] bg-sky-soft md:h-full">
                <Image src={s.img} alt={s.alt} fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.05]" />
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/60 via-ink/0 to-transparent opacity-80" />
                <figcaption className="absolute inset-x-5 bottom-5 max-w-sm text-[15px] font-medium leading-snug text-white">{s.cap}</figcaption>
              </ClipReveal>
            </figure>
          ))}
          <Reveal delay={0.3} className="md:col-span-5">
            <div className="on-dark relative flex h-full min-h-[260px] flex-col justify-between overflow-hidden rounded-[24px] bg-navy p-7 text-white">
              <div aria-hidden className="absolute -bottom-24 -right-16 h-72 w-72 rounded-full" style={{ background: "radial-gradient(circle,#FFC65C88,transparent 65%)" }} />
              <p className="relative text-[14px] font-semibold text-sky">Come say hi</p>
              <div className="relative">
                <p className="font-display text-[30px] font-medium leading-tight tracking-[-0.02em]">2104 S Lamar Blvd<br />Austin, TX 78704</p>
                <a href="/contact#map" className="link-underline mt-4 inline-block text-[15px] font-semibold text-white">Get directions →</a>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
