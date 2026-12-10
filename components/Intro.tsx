"use client";
import { useEffect, useRef, useState } from "react";
import { createEngine, type Engine } from "./introParticles";
import { motion, AnimatePresence } from "motion/react";

/**
 * Opening "first light over the horizon" for Brightside.
 * A horizon draws across the night, the sun rises behind it, the logo assembles
 * and the curtain lifts on that same horizon (now a glowing smile-arc) to reveal the site.
 * Plays once per browser session; an inline <head> script sets html[data-intro]
 * before paint, so returning visitors and reduced-motion users never see it.
 */
const E = [0.16, 1, 0.3, 1] as const;
const IO = [0.76, 0, 0.24, 1] as const;
const WORD = "Brightside".split("");
const HOLD_MS = 2250; // fallback (no WebGL): when the lockup leaves
const HOLD_GL = 4300; // particles: earliest exit
const MAX_GL = 7500; // keep playing while someone is stirring, up to this

export const INTRO_SCRIPT = `(function(){try{var d=document.documentElement;var r=window.matchMedia('(prefers-reduced-motion: reduce)').matches;var s=sessionStorage.getItem('bs-intro');d.setAttribute('data-intro',(r||s)?'done':'play');}catch(e){document.documentElement.setAttribute('data-intro','done');}})();`;

const HORIZON = "58%";

function Overlay({ gl, canvasRef, onSkip, touch }: { gl: boolean; canvasRef: React.RefObject<HTMLCanvasElement | null>; onSkip: () => void; touch: boolean }) {
  return (
    <motion.div
      key="intro"
      id="intro"
      role="dialog" aria-label="Brightside Dental intro"
      className="fixed inset-0 z-[100]"
      initial={{ y: "0%" }}
      exit={{ y: "-118%", transition: { duration: 1.05, delay: 0.2, ease: IO } }}
    >
      {/* night */}
      <div className="absolute inset-0 overflow-hidden bg-[#050F24]">
        {/* first light: the sky above the horizon warms up */}
        <motion.div className="absolute inset-0"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.6, delay: 0.35, ease: IO }}
          style={{ background: `radial-gradient(110% 60% at 50% ${HORIZON}, #163478 0%, #0B1F4A 30%, #061430 60%, #040C1E 100%)` }} />

        {/* sun rising behind the horizon (clipped at the horizon line) */}
        <div className="absolute inset-x-0 top-0" style={{ height: HORIZON, overflow: "hidden" }}>
          <motion.div className="absolute left-1/2 h-[54vmin] w-[54vmin] -translate-x-1/2 rounded-full"
            style={{ bottom: "-33vmin", background: "radial-gradient(closest-side, #FFF3D6 0%, #FFD98A 18%, rgba(255,198,92,.55) 38%, rgba(140,200,255,.18) 66%, transparent 100%)", filter: "blur(28px)" }}
            initial={{ y: "45%", opacity: 0, scale: 0.8 }} animate={{ y: "0%", opacity: [0, 0.9, 0.7], scale: 1 }}
            transition={{ duration: 2.2, delay: 0.5, ease: E }} />
          {/* long, slow light rays */}
          <motion.div className="absolute left-1/2 h-[160vmax] w-[160vmax] -translate-x-1/2 translate-y-1/2"
            style={{ bottom: 0, background: "repeating-conic-gradient(from 0deg at 50% 50%, rgba(255,226,160,.05) 0deg 2.5deg, transparent 3deg 14deg)", maskImage: "radial-gradient(closest-side, #000 0%, transparent 70%)", WebkitMaskImage: "radial-gradient(closest-side, #000 0%, transparent 70%)" }}
            initial={{ opacity: 0, rotate: -8 }} animate={{ opacity: [0, 1, 0.6], rotate: 4 }}
            transition={{ opacity: { duration: 1.6, delay: 0.9 }, rotate: { duration: 3, delay: 0.6, ease: "easeOut" } }} />
        </div>
        {/* soft reflection under the horizon */}
        <motion.div className="absolute left-1/2 h-[30vmin] w-[90vmin] -translate-x-1/2 rounded-full"
          style={{ top: HORIZON, background: "radial-gradient(closest-side, rgba(255,198,92,.22), transparent)", filter: "blur(20px)" }}
          initial={{ opacity: 0, scaleX: 0.3 }} animate={{ opacity: 1, scaleX: 1 }} transition={{ duration: 1.4, delay: 0.6, ease: E }} />

        {/* the horizon line draws out from the centre */}
        <motion.div className="absolute inset-x-0 h-px origin-center"
          style={{ top: HORIZON, background: "linear-gradient(90deg, transparent, #8CC8FF 22%, #FFE3A3 50%, #8CC8FF 78%, transparent)", boxShadow: "0 0 18px 2px rgba(255,214,140,.45)" }}
          initial={{ scaleX: 0, opacity: 0 }} animate={{ scaleX: 1, opacity: 1 }} transition={{ duration: 0.9, ease: E }} />
      </div>

      {/* curtain edge: the horizon becomes a glowing smile-arc that carries the night away */}
      <svg className="pointer-events-none absolute left-0 top-full h-[16vh] w-full" viewBox="0 0 1440 140" preserveAspectRatio="none">
        <defs>
          <linearGradient id="in-edge" x1="0" x2="1"><stop offset="0" stopColor="#8CC8FF" stopOpacity="0" /><stop offset=".3" stopColor="#8CC8FF" /><stop offset=".5" stopColor="#FFE3A3" /><stop offset=".7" stopColor="#8CC8FF" /><stop offset="1" stopColor="#8CC8FF" stopOpacity="0" /></linearGradient>
          <filter id="in-glow" x="-10%" y="-200%" width="120%" height="500%"><feGaussianBlur stdDeviation="6" /></filter>
        </defs>
        <path d="M0 0 H1440 V4 Q720 150 0 4 Z" fill="#050F24" />
        <path d="M0 4 Q720 150 1440 4" fill="none" stroke="url(#in-edge)" strokeWidth="10" opacity=".55" filter="url(#in-glow)" vectorEffect="non-scaling-stroke" />
        <path d="M0 4 Q720 150 1440 4" fill="none" stroke="url(#in-edge)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>

      {/* particle field: thousands of motes of dawn light that gather into the mark */}
      {gl && <canvas ref={canvasRef} className="pointer-events-none absolute inset-0" />}

      {/* lockup (fallback when WebGL is unavailable) */}
      {!gl && <motion.div className="absolute inset-x-0 flex -translate-y-1/2 items-center justify-center gap-[2.4vmin] px-6"
        style={{ top: "44%" }}
        exit={{ opacity: 0, y: -28, scale: 0.96, filter: "blur(10px)", transition: { duration: 0.5, ease: E } }}>
        <motion.svg viewBox="0 0 40 40" className="h-[13vmin] max-h-[104px] min-h-[56px] w-[13vmin] min-w-[56px] max-w-[104px] shrink-0 overflow-visible"
          initial={{ scale: 0.7, opacity: 0, filter: "blur(6px)" }} animate={{ scale: 1, opacity: 1, filter: "blur(0px)" }}
          transition={{ duration: 0.9, delay: 0.45, ease: E }}>
          <defs>
            <linearGradient id="in-sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE7AE" /><stop offset="1" stopColor="#FFB13B" /></linearGradient>
            <linearGradient id="in-tile" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#12295A" /><stop offset="1" stopColor="#0A1E3F" /></linearGradient>
            <clipPath id="in-hz"><rect x="0" y="0" width="40" height="24.3" /></clipPath>
          </defs>
          <rect x=".5" y=".5" width="39" height="39" rx="11.5" fill="url(#in-tile)" stroke="rgba(140,200,255,.35)" />
          <g clipPath="url(#in-hz)">
            <motion.path d="M11 24a9 9 0 0 1 18 0Z" fill="url(#in-sun)"
              initial={{ y: 10 }} animate={{ y: 0 }} transition={{ duration: 0.9, delay: 0.7, ease: E }} />
          </g>
          {/* rays flash once as the sun clears the horizon */}
          {[-64, -32, 0, 32, 64].map((deg, i) => (
            <motion.line key={deg} x1="20" y1="10.5" x2="20" y2="8" stroke="#FFD98A" strokeWidth="1.2" strokeLinecap="round"
              style={{ transformOrigin: "20px 24px", rotate: deg }}
              initial={{ opacity: 0, pathLength: 0 }} animate={{ opacity: [0, 1, 0], pathLength: [0, 1, 1] }}
              transition={{ duration: 0.8, delay: 1.25 + i * 0.04, ease: "easeOut" }} />
          ))}
          {/* the smile */}
          <motion.path d="M7 24.5c3.5 6 8 8.5 13 8.5s9.5-2.5 13-8.5" fill="none" stroke="#8CC8FF" strokeWidth="2.6" strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }}
            transition={{ pathLength: { duration: 0.8, delay: 0.95, ease: IO }, opacity: { duration: 0.1, delay: 0.95 } }} />
        </motion.svg>

        <div className="flex items-baseline gap-[1.4vmin] leading-none">
          <span className="font-display flex overflow-hidden pb-[0.12em] text-[clamp(40px,10vmin,104px)] font-semibold tracking-[-0.035em] text-white">
            {WORD.map((ch, i) => (
              <motion.span key={i} className="inline-block"
                initial={{ y: "110%", opacity: 0, filter: "blur(8px)" }} animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
                transition={{ duration: 0.85, delay: 0.8 + i * 0.035, ease: E }}>
                {ch}
              </motion.span>
            ))}
          </span>
          <motion.span className="hidden text-[clamp(18px,3.6vmin,34px)] font-medium text-white/55 sm:inline"
            initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, delay: 1.25, ease: E }}>
            Dental
          </motion.span>
        </div>
      </motion.div>}

      {gl && (
        <motion.p className="pointer-events-none absolute inset-x-0 bottom-[9vh] flex items-center justify-center gap-3 text-[12px] font-medium tracking-[0.02em] text-white/55"
          initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 2.4, ease: E }}
          exit={{ opacity: 0, transition: { duration: 0.25 } }}>
          <span className="relative flex h-5 w-5 items-center justify-center">
            <span className="absolute inset-0 animate-ping rounded-full border border-[#FFD98A]/40" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#FFD98A]" />
          </span>
          {touch ? "Touch to stir the light" : "Move your cursor to stir the light"}
        </motion.p>
      )}

      <motion.button type="button" onClick={onSkip}
        className="absolute right-5 top-5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-[12px] font-semibold tracking-[0.04em] text-white/70 backdrop-blur-md transition hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#8CC8FF]"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.8 }}
        exit={{ opacity: 0, transition: { duration: 0.2 } }}>
        Skip intro
      </motion.button>

      {/* tagline under the horizon */}
      <motion.p className="absolute inset-x-0 text-center text-[11px] font-semibold uppercase tracking-[0.34em] text-[#8CC8FF]/80"
        style={{ top: `calc(${HORIZON} + 7vh)` }}
        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 1.35, ease: E }}
        exit={{ opacity: 0, transition: { duration: 0.3 } }}>
        Austin, Texas <span className="text-[#FFC65C]">·</span> First light since 2011
      </motion.p>
    </motion.div>
  );
}

export default function Intro() {
  const [show, setShow] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [gl, setGl] = useState(true);
  const [touch, setTouch] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const finishRef = useRef<() => void>(() => {});

  useEffect(() => {
    setMounted(true);
    if (document.documentElement.dataset.intro !== "play") return;
    setTouch(window.matchMedia("(pointer: coarse)").matches);
    setShow(true);
    window.__lenis?.stop();

    let done = false;
    let engine: Engine | null = null;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const later = (fn: () => void, ms: number) => timers.push(setTimeout(fn, ms));

    const finish = () => {
      if (done) return; done = true;
      try { sessionStorage.setItem("bs-intro", "1"); } catch {}
      engine?.burst();
      // light bursts from the sun, then the curtain lifts on the horizon
      later(() => setShow(false), engine ? 260 : 0);
      later(() => window.dispatchEvent(new Event("intro:reveal")), (engine ? 260 : 0) + 380);
      later(() => { document.documentElement.dataset.intro = "done"; window.__lenis?.start(); engine?.destroy(); engine = null; }, 1700);
    };
    finishRef.current = finish;

    // the canvas mounts with the overlay; start the engine on the next frame
    let raf = 0, tries = 0;
    const boot = () => {
      const c = canvasRef.current;
      if (!c && tries++ < 30) { raf = requestAnimationFrame(boot); return; }
      try { engine = c ? createEngine(c) : null; } catch { engine = null; }
      if (!engine) { setGl(false); later(finish, HOLD_MS); return; }
      engine.start();
      // keep going while the visitor is playing with the light, within reason
      let lastMove = 0;
      const mv = () => { lastMove = performance.now(); };
      window.addEventListener("pointermove", mv, { passive: true });
      const t0 = performance.now();
      const check = () => {
        const el = performance.now() - t0;
        if (el >= MAX_GL || performance.now() - lastMove > 700) { window.removeEventListener("pointermove", mv); finish(); }
        else later(check, 150);
      };
      later(check, HOLD_GL);
    };
    raf = requestAnimationFrame(boot);

    const key = (e: KeyboardEvent) => { if (["Escape", "Enter"].includes(e.key)) finish(); };
    window.addEventListener("keydown", key);
    return () => {
      cancelAnimationFrame(raf); timers.forEach(clearTimeout);
      window.removeEventListener("keydown", key);
      engine?.destroy();
    };
  }, []);

  return (
    <>
      {/* server-rendered night cover, so the site never flashes before the intro mounts */}
      {!mounted && <div id="intro-cover" aria-hidden="true" className="fixed inset-0 z-[100] bg-[#050F24]" />}
      <AnimatePresence>{show && <Overlay gl={gl} canvasRef={canvasRef} touch={touch} onSkip={() => finishRef.current()} />}</AnimatePresence>
    </>
  );
}
