"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Star, ArrowDown } from "lucide-react";
import { Button } from "./Button";
import { createEngine, type Draw, type Engine } from "./introParticles";

/**
 * Signature moment (sites-premium-build): scrolling IS the sunrise.
 * The hero is pinned while the night turns to morning. Stars condense into the Brightside mark
 * (sun + smile), "Bright" and "side" travel in from the edges of the screen and meet,
 * then the mark rises and the headline is revealed line by line.
 * Scroll progress drives the particle engine (uProgress) and one GSAP timeline.
 */

const OUT = "power3.out"; // ~ cubic-bezier(0.22,1,0.36,1)

const mark: Draw = (x, W, H, mobile) => {
  const S = mobile ? Math.min(W * 0.78, H * 0.36) : Math.min(W * 0.4, H * 0.44);
  const cx = W / 2, cy = H * (mobile ? 0.36 : 0.38);
  x.lineCap = "round"; x.lineJoin = "round";
  // sun on the horizon
  x.fillStyle = "rgb(255,0,0)";
  x.beginPath(); x.arc(cx, cy, S * 0.22, Math.PI, 0); x.closePath(); x.fill();
  // rays
  x.strokeStyle = "rgb(255,0,0)"; x.lineWidth = Math.max(2, S * 0.022);
  for (let i = 0; i < 7; i++) {
    const a = Math.PI + (i + 1) * (Math.PI / 8);
    x.beginPath(); x.moveTo(cx + Math.cos(a) * S * 0.3, cy + Math.sin(a) * S * 0.3); x.lineTo(cx + Math.cos(a) * S * 0.38, cy + Math.sin(a) * S * 0.38); x.stroke();
  }
  // the smile
  x.strokeStyle = "rgb(0,255,0)"; x.lineWidth = Math.max(3, S * 0.05);
  x.beginPath(); x.moveTo(cx - S * 0.44, cy + S * 0.04);
  x.bezierCurveTo(cx - S * 0.26, cy + S * 0.36, cx + S * 0.26, cy + S * 0.36, cx + S * 0.44, cy + S * 0.04); x.stroke();
  return { sunX: cx, sunY: cy };
};

export default function HeroScene() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<"pending" | "scene" | "static">("pending");

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setMode(reduce ? "static" : "scene");
  }, []);

  useEffect(() => {
    if (mode !== "scene" || !root.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const el = root.current;
    const q = gsap.utils.selector(el);
    const mobile = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 700;

    // scroll progress, smoothed for the particles
    const prog = { raw: 0, s: 0 };
    let engine: Engine | null = null;
    let dead = false;
    // build the particle field once the page is idle, so it never competes with first paint
    const boot = () => {
    if (dead) return;
    try {
      engine = canvas.current ? createEngine(canvas.current, {
        draw: mark,
        scatter: "sky",
        count: [3600, 12000],
        blend: "normal",
        colors: [[1, 0.74, 0.3], [0.5, 0.72, 1], [0.5, 0.72, 1]],
        ambient: [[0.96, 0.97, 1], [0.72, 0.84, 1]],
        ambientShare: 0.42,
        bloom: 0.035,
        rise: 0,
        progress: () => (prog.s += (prog.raw - prog.s) * 0.12),
      }) : null;
    } catch { engine = null; }
    engine?.start();
    };
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    const bootT = setTimeout(() => (idle ? idle(boot, { timeout: 1200 }) : boot()), 250);

    document.documentElement.setAttribute("data-night", "");
    document.documentElement.setAttribute("data-scene", "");
    const ctx = gsap.context(() => {
      // opening on load: stars fade in, the horizon draws, the two words arrive at the edges
      const intro = gsap.timeline({ defaults: { ease: OUT } });
      intro.from(q(".hs-horizon"), { scaleX: 0, duration: 1.4 }, 0.1)
        // words stay painted from the first frame (LCP); they only glide and sharpen
        .from(q(".hs-bright"), { xPercent: -35, filter: "blur(12px)", duration: 1.4 }, 0.15)
        .from(q(".hs-side"), { xPercent: 35, filter: "blur(12px)", duration: 1.4 }, 0.2)
        .from(q(".hs-hint"), { y: 12, opacity: 0, duration: 0.8 }, 1.1);

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6,
          onUpdate: (st) => {
            prog.raw = st.progress;
            engine?.setSpread(0);
            document.documentElement.toggleAttribute("data-night", st.progress < 0.42 && st.isActive);
            document.documentElement.toggleAttribute("data-scene", st.progress < 0.88);
          },
          onLeave: () => { document.documentElement.removeAttribute("data-night"); document.documentElement.removeAttribute("data-scene"); },
          onEnterBack: () => document.documentElement.toggleAttribute("data-night", prog.raw < 0.42),
        },
      });
      // sky: night -> first light -> morning
      tl.to(q(".hs-night"), { opacity: 0, duration: 0.4 }, 0.22)
        .fromTo(q(".hs-dawn"), { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.16)
        .to(q(".hs-dawn"), { opacity: 0, duration: 0.25 }, 0.5)
        .fromTo(q(".hs-day"), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.38)
        .fromTo(q(".hs-sunglow"), { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.45 }, 0.12)
        .to(q(".hs-hint"), { opacity: 0, duration: 0.05 }, 0.02)
        // the words travel from the edges and meet under the mark
        .to(q(".hs-bright"), { x: () => Number((q(".hs-bright")[0] as HTMLElement).dataset.dx || 0), duration: 0.36, ease: "power2.inOut" }, 0.06)
        .to(q(".hs-side"), { x: () => -Number((q(".hs-side")[0] as HTMLElement).dataset.dx || 0), duration: 0.36, ease: "power2.inOut" }, 0.06)
        .to(q(".hs-word"), { color: "#0A1E3F", duration: 0.2 }, 0.36)
        .to(q(".hs-horizon"), { opacity: 0, duration: 0.14 }, 0.3)
        .to(q(".hs-words"), { y: -30, opacity: 0, filter: "blur(8px)", duration: 0.12 }, 0.6)
        // the mark rises and settles small above the headline
        .to(canvas.current, { y: () => -window.innerHeight * (mobile ? 0.19 : 0.21), scale: mobile ? 0.5 : 0.42, duration: 0.18, ease: "power2.inOut" }, 0.6)
        .to(q(".hs-sunglow"), { y: () => -window.innerHeight * 0.21, scale: 0.55, opacity: 0.7, duration: 0.18, ease: "power2.inOut" }, 0.6)
        // headline by line, then the rest
        .fromTo(q(".hs-line > span"), { yPercent: 110, y: 0 }, { yPercent: 0, y: 0, duration: 0.12, stagger: 0.035, ease: OUT }, 0.7)
        .fromTo(q(".hs-after"), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.1, stagger: 0.03, ease: OUT }, 0.8)
        .to({}, { duration: 0.06 }, 0.94); // rest on the final frame before release
    }, el);

    // distance each word travels: from its edge to the centre lockup
    const measure = () => {
      const b = el.querySelector<HTMLElement>(".hs-bright"), s = el.querySelector<HTMLElement>(".hs-side");
      if (!b || !s) return;
      const W = window.innerWidth;
      const gap = 0;
      const total = b.offsetWidth + s.offsetWidth + gap;
      const left0 = (W - total) / 2;
      b.dataset.dx = String(left0 - b.offsetLeft);
      s.dataset.dx = String(s.offsetLeft - (left0 + b.offsetWidth + gap));
    };
    measure();
    ScrollTrigger.addEventListener("refreshInit", measure);
    ScrollTrigger.refresh();

    const io = new IntersectionObserver(([en]) => engine?.pause(!en.isIntersecting));
    io.observe(el);
    return () => {
      ScrollTrigger.removeEventListener("refreshInit", measure);
      dead = true; clearTimeout(bootT);
      ctx.revert(); io.disconnect(); engine?.destroy();
      document.documentElement.removeAttribute("data-night");
      document.documentElement.removeAttribute("data-scene");
    };
  }, [mode]);

  const scene = mode !== "static";

  return (
    <section ref={root} aria-label="Brightside Dental" className={scene ? "hs-scene relative h-[300vh] md:h-[340vh]" : "relative"}>
      <div className={scene ? "sticky top-0 h-[100svh] overflow-hidden" : "relative overflow-hidden pb-24 pt-32"}>
        {/* sky layers */}
        <div aria-hidden className="absolute inset-0 -z-10">
          <div className="hs-day absolute inset-0" style={{ opacity: scene ? 0 : 1, background: "linear-gradient(180deg,#CFE3FF 0%,#E6F1FF 40%,#F6FAFF 70%,#FFFFFF 100%)" }} />
          <div className="hs-dawn absolute inset-0" style={{ opacity: 0, background: "radial-gradient(120% 80% at 50% 62%, #FFD9A0 0%, #F6A97A 18%, #7C79C8 42%, #263E86 70%, #0B1A40 100%)" }} />
          <div className="hs-night absolute inset-0" style={{ opacity: scene ? 1 : 0, background: "radial-gradient(120% 70% at 50% 70%, #10275C 0%, #081634 45%, #040B1C 100%)" }} />
          <div className="hs-sunglow absolute left-1/2 top-[38%] h-[90vmin] w-[90vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ opacity: scene ? 0 : 0.8, background: "radial-gradient(closest-side, rgba(255,226,160,.55), rgba(255,198,92,.18) 45%, transparent 75%)" }} />
        </div>

        {scene && <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full origin-[50%_38%]" />}
        {!scene && (
          <svg aria-hidden viewBox="0 0 120 70" className="mx-auto block h-24 w-40">
            <path d="M34 40a26 26 0 0 1 52 0Z" fill="#FFC65C" />
            <path d="M8 41c14 24 90 24 104 0" fill="none" stroke="#2F6BFF" strokeWidth="6" strokeLinecap="round" />
          </svg>
        )}

        {/* horizon */}
        {scene && <div aria-hidden className="hs-horizon absolute inset-x-0 top-[38%] h-px origin-center" style={{ background: "linear-gradient(90deg,transparent,rgba(140,200,255,.8) 25%,#FFE3A3 50%,rgba(140,200,255,.8) 75%,transparent)" }} />}

        {/* the two words, at the edges of the screen */}
        {scene && (
          <div aria-hidden className="hs-words pointer-events-none absolute inset-x-0 top-[60%] flex justify-between px-[3vw] md:top-[64%]">
            <span className="hs-bright hs-word font-display text-[17vw] md:text-[clamp(64px,13vw,200px)] font-medium leading-none tracking-[-0.045em] text-white">Bright</span>
            <span className="hs-side hs-word font-display text-[17vw] md:text-[clamp(64px,13vw,200px)] font-medium leading-none tracking-[-0.045em] text-white">side</span>
          </div>
        )}

        {/* final frame: the headline */}
        <div className={scene ? "absolute inset-x-0 top-[34%] px-5 text-center md:top-[36%]" : "px-5 pt-8 text-center"}>
          <h1 className="font-display mx-auto max-w-[15ch] text-[clamp(40px,7.6vw,104px)] font-medium leading-[1.02] tracking-[-0.04em] text-ink">
            <span className="hs-line block overflow-hidden pb-[0.08em]"><span className="block">The <em className="accent not-italic">bright</em> side of</span></span>
            <span className="hs-line block overflow-hidden pb-[0.08em]"><span className="block">the dental chair.</span></span>
          </h1>
          <p className="hs-after mx-auto mt-6 max-w-[34rem] text-[17px] leading-relaxed text-ink-2 md:text-[20px]">
            Family dentistry in South Austin with same-week appointments, upfront pricing, and a team that actually explains things.
          </p>
          <div className="hs-after mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button href="/contact#book" size="lg" arrow>Book a visit</Button>
            <Button href="/services" size="lg" variant="secondary">See services & prices</Button>
          </div>
          <div className="hs-after mt-8 flex items-center justify-center gap-4">
            <div className="flex -space-x-2.5">
              {["priya", "tom", "sofia", "chris"].map((p) => (
                <Image key={p} src={`/img/team-${p}.jpg`} alt="" width={40} height={40} className="h-10 w-10 rounded-full border-2 border-white object-cover object-top" />
              ))}
            </div>
            <div className="text-left text-[14px] leading-tight">
              <div className="flex gap-0.5 text-sun" aria-hidden>{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}</div>
              <p className="mt-1 text-ink-2"><strong className="font-semibold text-ink">4.9</strong> from 1,200+ Google reviews</p>
            </div>
          </div>
        </div>

        {scene && (
          <p className="hs-hint absolute inset-x-0 bottom-8 flex items-center justify-center gap-2 text-[13px] font-medium tracking-[0.02em] text-white/60">
            <ArrowDown className="h-4 w-4 animate-bounce" aria-hidden /> Scroll to sunrise
          </p>
        )}
      </div>
    </section>
  );
}
