"use client";
import { Fragment, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, ArrowLeft, ArrowRight } from "lucide-react";
import { SERVICES } from "@/lib/data";

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Dark sections switch the navbar to its night style while they sit under it */
export function useNightNav(ref: React.RefObject<HTMLElement | null>, on = true) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !on) return;
    gsap.registerPlugin(ScrollTrigger);
    const html = document.documentElement;
    const st = ScrollTrigger.create({ trigger: el, start: "top 40px", end: "bottom 40px", refreshPriority: -1, onToggle: (self) => (self.isActive ? html.setAttribute("data-night", "") : html.removeAttribute("data-night")) });
    return () => { st.kill(); };
  }, [ref, on]);
}

/* ───────────────────────── Statement: words light up, photos open inside the sentence ───────────────────────── */
type Bit = string | { img: string; alt: string };
const STATEMENT: Bit[] = [
  "We built a dental office", { img: "/img/space-reception.jpg", alt: "Brightside reception with plants and warm light" },
  "for people who would rather be anywhere else. Gentle hands,", { img: "/img/team-priya.jpg", alt: "Priya, lead hygienist" },
  "prices you see before we start, and a kids’ room", { img: "/img/space-kids.jpg", alt: "Kids’ room with clouds on the ceiling" },
  "with clouds on the ceiling.",
];

export function Statement() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el || reduced()) { el?.classList.add("st-static"); return; }
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const words = gsap.utils.toArray<HTMLElement>(".st-w");
      const pills = gsap.utils.toArray<HTMLElement>(".st-pill");
      const tl = gsap.timeline({ scrollTrigger: { trigger: ".st-text", start: "top 82%", end: "bottom 45%", scrub: 0.6 } });
      tl.to(words, { color: "var(--ink)", stagger: 0.12, duration: 0.6, ease: "none" }, 0);
      pills.forEach((p, i) => {
        const at = (words.findIndex((w) => w.compareDocumentPosition(p) & Node.DOCUMENT_POSITION_FOLLOWING) + 1) * 0.12;
        tl.fromTo(p, { width: 0, opacity: 0.3 }, { width: () => p.dataset.w + "em", opacity: 1, duration: 0.9, ease: "power2.out" }, Math.max(0, at - 0.2 + i * 0.02));
        tl.fromTo(p.querySelector("img"), { scale: 1.5 }, { scale: 1, duration: 1.2, ease: "power2.out" }, "<");
      });
      gsap.fromTo(".st-eyebrow", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 80%" } });
    }, el);
    return () => ctx.revert();
  }, []);

  let wi = 0;
  return (
    <section ref={root} className="st relative bg-white pb-20 pt-24 md:pb-28 md:pt-40" aria-labelledby="st-h">
      <div className="mx-auto max-w-[1180px] px-5 md:px-8">
        <p className="st-eyebrow flex items-center gap-3 font-mono text-[12px] uppercase tracking-[0.16em] text-ink-2"><span className="h-px w-8 bg-brand" />Why Brightside</p>
        <h2 id="st-h" className="st-text font-display mt-8 text-[34px] font-medium leading-[1.12] tracking-[-0.03em] md:text-[clamp(44px,5.2vw,76px)] md:leading-[1.06]">
          {STATEMENT.map((b, bi) =>
            typeof b === "string" ? (
              <Fragment key={bi}>{b.split(" ").map((w) => <span key={wi++} className="st-w">{w} </span>)}</Fragment>
            ) : (
              <span key={bi} className="st-pill" data-w={bi === 3 ? 1.5 : 2.1}>
                <Image src={b.img} alt={b.alt} width={240} height={160} sizes="160px" />
              </span>
            )
          )}
        </h2>
      </div>
    </section>
  );
}

/* ───────────────────────── Services tray: horizontal, pinned, technical drawings ───────────────────────── */
const P = { fill: "none", stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, vectorEffect: "non-scaling-stroke" as const };
const D = { ...P, strokeDasharray: "3 5", opacity: 0.55 };
const TOOTH = "M60 52c10-10 26-12 40-4 14-8 30-6 40 4 12 12 10 36 4 56-5 18-6 40-12 56-4 10-14 10-16 0-3-16-6-34-16-34s-13 18-16 34c-2 10-12 10-16 0-6-16-7-38-12-56-6-20-8-44 4-56z";

const ART: Record<string, React.ReactNode> = {
  preventive: (
    <>
      <path d={TOOTH} pathLength={1} {...P} />
      <path d="M72 70c8-6 20-6 28 0" pathLength={1} {...P} />
      <path d="M150 40l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" pathLength={1} {...P} />
      <path d="M40 52v120M36 52h8M36 172h8" pathLength={1} {...D} />
      <path d="M60 186h80M60 182v8M140 182v8" pathLength={1} {...D} />
    </>
  ),
  kids: (
    <>
      <path d="M70 80c8-8 20-9 30-3 10-6 22-5 30 3 9 9 7 26 3 40-3 13-4 28-8 39-3 7-10 7-12 0-2-11-4-23-13-23s-11 12-13 23c-2 7-9 7-12 0-4-11-5-26-8-39-4-14-6-31 3-40z" pathLength={1} {...P} />
      <path d="M88 108c4 5 20 5 24 0" pathLength={1} {...P} />
      <circle cx="90" cy="96" r="2" pathLength={1} {...P} /><circle cx="110" cy="96" r="2" pathLength={1} {...P} />
      <path d="M150 30c12 0 20 9 20 20 0 13-12 22-20 26-8-4-20-13-20-26 0-11 8-20 20-20z" pathLength={1} {...P} />
      <path d="M150 76c-2 14 6 22 0 38s-14 18-20 22" pathLength={1} {...D} />
    </>
  ),
  cosmetic: (
    <>
      <path d={TOOTH} pathLength={1} {...P} transform="translate(-24 0)" />
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={140 + i * 2} y={50 + i * 24} width="34" height="18" rx="5" pathLength={1} {...P} opacity={1 - i * 0.15} />)}
      <path d="M128 59h-10M128 155h-10" pathLength={1} {...D} />
      <path d="M118 59v96" pathLength={1} {...D} />
    </>
  ),
  invisalign: (
    <>
      <path d="M40 150c0-60 26-104 60-104s60 44 60 104" pathLength={1} {...P} />
      <path d="M30 152c0-68 30-116 70-116s70 48 70 116" pathLength={1} {...P} strokeWidth={1} />
      {[...Array(9)].map((_, i) => { const a = Math.PI * (0.06 + i * 0.11); return <path key={i} d={`M${100 - Math.cos(a) * 52} ${150 - Math.sin(a) * 92}l${-Math.cos(a) * 12} ${-Math.sin(a) * 12}`} pathLength={1} {...P} />; })}
      <path d="M100 46v-24M94 22h12" pathLength={1} {...D} />
      <path d="M20 176h160" pathLength={1} {...D} />
    </>
  ),
  restorative: (
    <>
      <path d="M64 46c8-8 24-10 36-3 12-7 28-5 36 3 6 6 8 18 6 30H58c-2-12 0-24 6-30z" pathLength={1} {...P} />
      <path d="M70 98h60c-2 10-4 20-6 24H76c-2-4-4-14-6-24z" pathLength={1} {...P} />
      <path d="M84 122l4 54M116 122l-4 54" pathLength={1} {...P} />
      <path d="M100 76v22" pathLength={1} {...D} />
      <path d="M150 60h20M150 110h20M160 60v50" pathLength={1} {...D} />
      <path d="M30 98h24" pathLength={1} {...D} />
    </>
  ),
  emergency: (
    <>
      <circle cx="100" cy="100" r="62" pathLength={1} {...P} />
      <circle cx="100" cy="100" r="70" pathLength={1} {...D} />
      <path d="M100 100V58M100 100l30 18" pathLength={1} {...P} />
      {[...Array(12)].map((_, i) => { const a = (i / 12) * Math.PI * 2; return <path key={i} d={`M${100 + Math.cos(a) * 54} ${100 + Math.sin(a) * 54}L${100 + Math.cos(a) * 60} ${100 + Math.sin(a) * 60}`} pathLength={1} {...P} />; })}
      <path d="M30 180h140" pathLength={1} {...P} />
      <path d="M70 180a30 30 0 0160 0" pathLength={1} {...P} />
    </>
  ),
};
const LEGEND: Record<string, string> = { preventive: "FIG. 01 — Molar, buccal view", kids: "FIG. 02 — Primary tooth, happy", cosmetic: "FIG. 03 — Shade guide, A1 → B1", invisalign: "FIG. 04 — Upper arch + aligner", restorative: "FIG. 05 — Same-day crown, exploded", emergency: "FIG. 06 — 7:00 AM, same day" };

function Plate({ s, i }: { s: (typeof SERVICES)[number]; i: number }) {
  const top = s.items.slice(0, 2);
  return (
    <article className="tr-plate group relative flex w-[84vw] shrink-0 snap-center flex-col rounded-[28px] border border-white/10 bg-white/[0.03] p-6 sm:w-[420px] md:p-7" aria-labelledby={`tr-${s.id}`}>
      <div className="flex items-center justify-between font-mono text-[12px] uppercase tracking-[0.14em] text-white/45">
        <span>{String(i + 1).padStart(2, "0")} / 06</span><span>{s.items[0].time}</span>
      </div>
      <div className="relative mx-auto mb-4 mt-6 w-full max-w-[240px] text-sky lg:mt-2 lg:max-w-[min(190px,20vh)]">
        <svg viewBox="0 0 200 200" className="tr-art aspect-square w-full" aria-hidden>{ART[s.id]}</svg>
        <span className="mt-2 block text-center font-mono text-[10.5px] uppercase tracking-[0.14em] text-white/35">{LEGEND[s.id]}</span>
      </div>
      <h3 id={`tr-${s.id}`} className="font-display text-[30px] font-medium tracking-[-0.02em] text-white">{s.name}</h3>
      <p className="mt-2 text-[15px] leading-relaxed text-white/60">{s.blurb}</p>
      <ul className="mt-6 space-y-2 border-t border-white/10 pt-5 text-[14.5px]">
        {top.map((it) => (
          <li key={it.name} className="flex items-baseline justify-between gap-4"><span className="text-white/80">{it.name}</span><span className="font-mono text-[13px] text-sky">{it.price}</span></li>
        ))}
      </ul>
      <Link href={`/services#${s.id}`} className="mt-auto inline-flex items-center gap-2 pt-6 text-[14px] font-semibold text-white">
        <span className="link-underline">See all {s.name.toLowerCase()}</span>
        <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
      </Link>
    </article>
  );
}

export function ServicesTray() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [pinned, setPinned] = useState(false);
  const stRef = useRef<ScrollTrigger | null>(null);
  useNightNav(root);

  useEffect(() => {
    const el = root.current, tr = track.current;
    if (!el || !tr) return;
    const plates = Array.from(tr.querySelectorAll<HTMLElement>(".tr-plate"));
    const light = (p: HTMLElement) => p.classList.add("on");
    if (reduced()) { plates.forEach(light); return; }
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1000px)", () => {
      setPinned(true);
      const dist = () => tr.scrollWidth - window.innerWidth + 64;
      const tween = gsap.to(tr, {
        x: () => -dist(), ease: "none",
        scrollTrigger: {
          trigger: el, start: "top top", end: () => "+=" + dist(), pin: ".tr-stage", scrub: 0.7, invalidateOnRefresh: true,
          onUpdate: (self) => {
            el.style.setProperty("--tp", String(self.progress));
            plates.forEach((p) => { const r = p.getBoundingClientRect(); if (r.left < window.innerWidth * 0.86) light(p); });
          },
        },
      });
      stRef.current = tween.scrollTrigger!;
      plates.slice(0, 2).forEach((p) => ScrollTrigger.create({ trigger: el, start: "top 55%", onEnter: () => light(p) }));
      return () => { setPinned(false); stRef.current = null; };
    });
    mm.add("(max-width: 999px)", () => {
      const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && light(e.target as HTMLElement)), { root: null, threshold: 0.45 });
      plates.forEach((p) => io.observe(p));
      const onScroll = () => el.style.setProperty("--tp", String(tr.scrollLeft / Math.max(1, tr.scrollWidth - tr.clientWidth)));
      tr.addEventListener("scroll", onScroll, { passive: true });
      return () => { io.disconnect(); tr.removeEventListener("scroll", onScroll); };
    });
    gsap.fromTo(el.querySelectorAll(".tr-h .ln > span"), { yPercent: 105, y: 0 }, { yPercent: 0, y: 0, duration: 1.1, stagger: 0.09, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 70%" } });
    return () => mm.revert();
  }, []);

  const step = (dir: number) => {
    const st = stRef.current, tr = track.current;
    if (st) {
      const per = (st.end - st.start) / (SERVICES.length - 1);
      const cur = Math.round((window.scrollY - st.start) / per);
      window.scrollTo({ top: st.start + Math.max(0, Math.min(SERVICES.length - 1, cur + dir)) * per, behavior: "smooth" });
    } else if (tr) tr.scrollBy({ left: dir * tr.clientWidth * 0.85, behavior: "smooth" });
  };

  return (
    <section ref={root} className="tr relative bg-[#061230] text-white" aria-labelledby="tr-h">
      <div className="tr-stage relative flex min-h-screen flex-col justify-center overflow-hidden py-20 lg:h-screen lg:justify-start lg:pb-6 lg:pt-28">
        <div aria-hidden className="tr-grid pointer-events-none absolute inset-0" />
        <div className="relative mx-auto flex w-full max-w-[1360px] flex-col justify-between gap-6 px-5 md:flex-row md:items-end md:px-8">
          <div>
            <p className="flex items-center gap-3 font-mono text-[12px] uppercase tracking-[0.16em] text-sky"><span className="h-px w-8 bg-sky" />Services &amp; prices</p>
            <h2 id="tr-h" className="tr-h font-display mt-5 text-[40px] font-medium leading-[1.02] tracking-[-0.03em] md:text-[64px]">
              <span className="ln block overflow-hidden pb-1"><span className="block">Six kinds of care.</span></span>
              <span className="ln block overflow-hidden pb-1"><span className="block text-sky">One price list, up front.</span></span>
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => step(-1)} aria-label="Previous service" className="grid h-12 w-12 place-items-center rounded-full border border-white/20 transition-colors hover:bg-white hover:text-navy"><ArrowLeft className="h-5 w-5" aria-hidden /></button>
            <button type="button" onClick={() => step(1)} aria-label="Next service" className="grid h-12 w-12 place-items-center rounded-full border border-white/20 transition-colors hover:bg-white hover:text-navy"><ArrowRight className="h-5 w-5" aria-hidden /></button>
          </div>
        </div>
        <div ref={track} className={`relative mt-10 flex gap-4 px-5 md:mt-10 md:gap-6 md:px-8 ${pinned ? "w-max" : "snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"}`} style={pinned ? { paddingLeft: "max(32px, calc((100vw - 1360px) / 2 + 32px))" } : undefined}>
          {SERVICES.map((s, i) => <Plate key={s.id} s={s} i={i} />)}
          <Link href="/contact#book" className="group relative flex w-[84vw] shrink-0 snap-center flex-col justify-between overflow-hidden rounded-[28px] p-8 sm:w-[440px]" style={{ background: "linear-gradient(150deg,#1D4ED8 0%,#2F6BFF 55%,#7DBBFF 100%)" }}>
            <span aria-hidden className="absolute -right-16 -top-24 h-72 w-72 rounded-full transition-transform duration-700 group-hover:scale-110" style={{ background: "radial-gradient(circle,#FFE3A3 0%,rgba(255,198,92,.45) 30%,transparent 65%)" }} />
            <span className="relative font-mono text-[12px] uppercase tracking-[0.14em] text-white/70">Not sure?</span>
            <span className="relative font-display text-[40px] font-medium leading-[1.04] tracking-[-0.025em]">Start with a checkup. We’ll take it from there.</span>
            <span className="relative inline-flex items-center gap-2 text-[15px] font-semibold">Book a visit <ArrowUpRight className="h-5 w-5 transition-transform group-hover:rotate-45" aria-hidden /></span>
          </Link>
          {pinned && <span className="w-8 shrink-0" />}
        </div>
        <div className="relative mx-auto mt-8 w-full max-w-[1360px] px-5 md:px-8">
          <div className="h-px w-full bg-white/10"><div className="tr-bar h-px origin-left bg-sky" /></div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── First visit: pinned photo, five scenes, progress lines ───────────────────────── */
const STEPS = [
  { t: "0:00", title: "Warm welcome", body: "Skip the clipboard. Your forms are done online before you arrive, and the coffee’s already on.", img: "/img/space-reception.jpg", alt: "Reception desk with plants", pos: "50% 40%" },
  { t: "0:10", title: "X-rays & 3D scan", body: "Low-dose, quick, and you watch it build on screen as it happens. No goopy molds.", img: "/img/space-scanner.jpg", alt: "3D intraoral scanner", pos: "50% 45%" },
  { t: "0:25", title: "Gentle cleaning", body: "By a hygienist who checks in with you. Raise a hand and everything stops, instantly.", img: "/img/space-room.jpg", alt: "Treatment room with a window", pos: "50% 50%" },
  { t: "0:50", title: "Your plan, explained", body: "Findings on screen, exact prices on paper. No pressure, no upsell, take it home and think.", img: "/img/space-consult.jpg", alt: "Consultation room", pos: "50% 50%" },
  { t: "1:00", title: "Done. Really.", body: "Book your next visit on the way out, or from your phone later. Tacos on South Lamar are optional.", img: "/img/space-exterior.jpg", alt: "Brightside building on South Lamar", pos: "50% 55%" },
];

export function FirstVisitCine() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [mode, setMode] = useState<"pin" | "static">("pin");
  useNightNav(root, mode === "pin");

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (reduced()) { setMode("static"); return; }
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const n = STEPS.length;
      const frames = gsap.utils.toArray<HTMLElement>(".fv-frame");
      const bars = gsap.utils.toArray<HTMLElement>(".fv-bar i");
      gsap.set(frames.slice(1), { clipPath: "inset(100% 0% 0% 0%)" });
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6, onUpdate: (s) => setActive(Math.min(n - 1, Math.floor(s.progress * n * 0.9999))) } });
      frames.forEach((f, i) => {
        const img = f.querySelector("img");
        tl.fromTo(img, { scale: 1.18, yPercent: -3 }, { scale: 1.02, yPercent: 3, duration: 1.2, ease: "none" }, i);
        if (i > 0) tl.to(f, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.45, ease: "power2.inOut" }, i - 0.05);
        tl.fromTo(bars[i], { scaleX: 0 }, { scaleX: 1, duration: 1, ease: "none" }, i);
      });
      gsap.fromTo(".fv-veil", { opacity: 0.2 }, { opacity: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 90%", end: "top top", scrub: true } });
      gsap.fromTo(".fv-shell", { clipPath: "inset(12% 8% 12% 8% round 32px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: el, start: "top 85%", end: "top top", scrub: true } });
    }, el);
    return () => ctx.revert();
  }, [mode]);

  if (mode === "static")
    return (
      <section ref={root} className="bg-white px-5 py-20 md:px-8 md:py-28" aria-labelledby="fv-h">
        <div className="mx-auto max-w-[1280px]">
          <p className="flex items-center gap-3 font-mono text-[12px] uppercase tracking-[0.16em] text-ink-2"><span className="h-px w-8 bg-brand" />Your first visit</p>
          <h2 id="fv-h" className="font-display mt-5 text-[40px] font-medium leading-[1.04] tracking-[-0.03em] md:text-[60px]">One hour, <span className="accent">minute by minute.</span></h2>
          <ol className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-5">
            {STEPS.map((s) => (
              <li key={s.t} className="overflow-hidden rounded-[20px] border border-line">
                <div className="relative aspect-[4/3]"><Image src={s.img} alt={s.alt} fill sizes="(min-width:1024px) 20vw, (min-width:768px) 50vw, 100vw" className="object-cover" style={{ objectPosition: s.pos }} /></div>
                <div className="p-5"><span className="font-mono text-[13px] text-brand">{s.t}</span><p className="font-display mt-1 text-[22px] font-medium">{s.title}</p><p className="mt-1 text-[15px] leading-relaxed text-ink-2">{s.body}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    );

  return (
    <section ref={root} className="fv relative bg-white" style={{ height: `${STEPS.length * 85 + 40}vh` }} aria-labelledby="fv-h">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="fv-shell absolute inset-0 overflow-hidden bg-navy">
          {STEPS.map((s, i) => (
            <div key={s.t} className="fv-frame absolute inset-0 overflow-hidden" style={{ zIndex: i }}>
              <Image src={s.img} alt={s.alt} fill sizes="100vw" className="object-cover" style={{ objectPosition: s.pos }} priority={false} />
            </div>
          ))}
          <div aria-hidden className="fv-veil absolute inset-0 z-10" style={{ background: "linear-gradient(90deg,rgba(4,11,28,.82) 0%,rgba(4,11,28,.55) 42%,rgba(4,11,28,.05) 75%),linear-gradient(0deg,rgba(4,11,28,.7) 0%,transparent 40%)" }} />
          <div className="relative z-20 mx-auto flex h-full max-w-[1360px] flex-col justify-between px-5 pb-8 pt-24 text-white md:px-8 md:pb-12 md:pt-32">
            <div>
              <p className="flex items-center gap-3 font-mono text-[12px] uppercase tracking-[0.16em] text-sky"><span className="h-px w-8 bg-sky" />Your first visit</p>
              <h2 id="fv-h" className="font-display mt-4 text-[34px] font-medium leading-[1.04] tracking-[-0.03em] md:text-[56px]">One hour,<br />minute by minute.</h2>
            </div>
            <div className="grid items-end gap-8 md:grid-cols-12">
              <div className="relative h-[190px] md:col-span-6 md:h-[220px]" aria-live="polite">
                {STEPS.map((s, i) => (
                  <div key={s.t} className="fv-copy absolute inset-x-0 bottom-0" data-on={active === i} data-past={active > i} aria-hidden={active !== i}>
                    <p className="font-mono text-[14px] text-sky">{s.t}</p>
                    <p className="font-display mt-2 text-[36px] font-medium leading-[1.05] tracking-[-0.025em] md:text-[52px]">{s.title}</p>
                    <p className="mt-3 max-w-[520px] text-[16px] leading-relaxed text-white/75 md:text-[18px]">{s.body}</p>
                  </div>
                ))}
              </div>
              <div aria-hidden className="hidden text-right font-display text-[160px] font-medium leading-[0.8] tracking-[-0.05em] text-white/90 md:col-span-6 md:block">
                <span className="fv-clock inline-block tabular-nums" key={active}>{STEPS[active].t}</span>
              </div>
            </div>
            <div className="fv-bar mt-8 grid grid-cols-5 gap-2 md:gap-3" aria-hidden>
              {STEPS.map((s, i) => (
                <div key={s.t}>
                  <div className="h-[2px] overflow-hidden rounded bg-white/20"><i className="block h-full origin-left bg-white" /></div>
                  <p className={`mt-2 hidden font-mono text-[11.5px] uppercase tracking-[0.12em] transition-colors duration-500 md:block ${i <= active ? "text-white" : "text-white/40"}`}>{s.title}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
