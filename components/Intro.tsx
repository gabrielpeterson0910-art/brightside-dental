"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";

/**
 * Opening "sunrise" over the logo. Plays once per browser session.
 * An inline script in <head> sets html[data-intro] to "play" or "done" before paint,
 * so returning visitors and reduced-motion users never see a flash of the overlay.
 */
const E = [0.16, 1, 0.3, 1] as const;
const IO = [0.65, 0, 0.35, 1] as const;
const WORD = "Brightside".split("");
const EXIT_AT = 1750; // ms: overlay starts lifting
const DONE_AT = 2600; // ms: overlay removed

export const INTRO_SCRIPT = `(function(){try{var d=document.documentElement;var r=window.matchMedia('(prefers-reduced-motion: reduce)').matches;var s=sessionStorage.getItem('bs-intro');d.setAttribute('data-intro',(r||s)?'done':'play');}catch(e){document.documentElement.setAttribute('data-intro','done');}})();`;

export default function Intro() {
  const [phase, setPhase] = useState<"idle" | "play" | "exit" | "done">("idle");

  useEffect(() => {
    if (document.documentElement.dataset.intro !== "play") { setPhase("done"); return; }
    setPhase("play");
    window.__lenis?.stop();
    const finish = () => {
      try { sessionStorage.setItem("bs-intro", "1"); } catch {}
      setPhase("exit");
      window.dispatchEvent(new Event("intro:reveal"));
    };
    const t1 = setTimeout(finish, EXIT_AT);
    const t2 = setTimeout(() => {
      setPhase("done");
      document.documentElement.dataset.intro = "done";
      window.__lenis?.start();
    }, DONE_AT);
    const skip = (e: KeyboardEvent | MouseEvent) => {
      if (e instanceof KeyboardEvent && !["Escape", "Enter", " "].includes(e.key)) return;
      clearTimeout(t1); finish();
    };
    window.addEventListener("keydown", skip);
    return () => { clearTimeout(t1); clearTimeout(t2); window.removeEventListener("keydown", skip); };
  }, []);

  if (phase === "done") return null;
  const running = phase === "play" || phase === "exit";

  return (
    <AnimatePresence>
      <motion.div
        id="intro"
        aria-hidden="true"
        onClick={() => phase === "play" && window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }))}
        className="fixed inset-0 z-[100] overflow-visible"
        initial={false}
        animate={phase === "exit" ? { y: "-112%" } : { y: "0%" }}
        transition={{ duration: 0.85, ease: IO }}
      >
        {/* Night base */}
        <div className="absolute inset-0 bg-[#071631]" />
        {/* Dawn sky fades in as the sun rises */}
        <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={running ? { opacity: 1 } : {}}
          transition={{ duration: 0.9, delay: 0.55, ease: IO }}
          style={{ background: "linear-gradient(180deg,#CFE3FF 0%,#E6F1FF 45%,#F6FAFF 100%)" }} />
        {/* Sun bloom */}
        <motion.div className="absolute left-1/2 top-1/2 h-[900px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full"
          initial={{ scale: 0.15, opacity: 0 }} animate={running ? { scale: 1, opacity: 1 } : {}}
          transition={{ duration: 1.4, delay: 0.35, ease: E }}
          style={{ background: "radial-gradient(circle, rgba(255,231,174,.95) 0%, rgba(255,198,92,.45) 16%, rgba(140,200,255,.25) 38%, transparent 62%)" }} />
        {/* Curved bottom edge: the horizon arc carries the overlay away */}
        <svg className="absolute left-0 top-full h-[14vh] w-full" viewBox="0 0 1440 120" preserveAspectRatio="none">
          <path d="M0 0 H1440 V10 Q720 130 0 10 Z" fill="#F6FAFF" />
          <path d="M0 10 Q720 130 1440 10" fill="none" stroke="#8CC8FF" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>

        {/* Logo lockup */}
        <motion.div className="relative flex h-full flex-col items-center justify-center"
          animate={phase === "exit" ? { y: -40, opacity: 0 } : { y: 0, opacity: 1 }} transition={{ duration: 0.5, ease: IO }}>
          <motion.svg viewBox="0 0 40 40" className="h-24 w-24 md:h-28 md:w-28"
            initial={{ scale: 0.6, rotate: -10, opacity: 0 }} animate={running ? { scale: 1, rotate: 0, opacity: 1 } : {}}
            transition={{ type: "spring", stiffness: 180, damping: 16, delay: 0.05 }}>
            <defs>
              <linearGradient id="in-sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFD98A" /><stop offset="1" stopColor="#FFB13B" /></linearGradient>
              <clipPath id="in-horizon"><rect x="0" y="0" width="40" height="24.2" /></clipPath>
            </defs>
            <rect width="40" height="40" rx="12" fill="#0A1E3F" />
            <g clipPath="url(#in-horizon)">
              <motion.path d="M11 24a9 9 0 0 1 18 0Z" fill="url(#in-sun)"
                initial={{ y: 11 }} animate={running ? { y: 0 } : {}} transition={{ duration: 0.75, delay: 0.3, ease: E }} />
              <motion.circle cx="20" cy="24" r="12" fill="#FFC65C" opacity="0.25"
                initial={{ y: 14, scale: 0.6 }} animate={running ? { y: 0, scale: 1 } : {}} transition={{ duration: 0.9, delay: 0.35, ease: E }} />
            </g>
            <motion.path d="M7 24.5c3.5 6 8 8.5 13 8.5s9.5-2.5 13-8.5" fill="none" stroke="#8CC8FF" strokeWidth="2.6" strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }} animate={running ? { pathLength: 1, opacity: 1 } : {}} transition={{ duration: 0.55, delay: 0.62, ease: IO }} />
          </motion.svg>

          <div className="mt-7 flex items-baseline gap-2.5 leading-none">
            <span className="font-display flex overflow-hidden pb-1 text-[44px] font-semibold tracking-[-0.03em] md:text-[56px]" aria-label="Brightside">
              {WORD.map((ch, i) => (
                <motion.span key={i} className="inline-block"
                  initial={{ y: "110%", color: "#FFFFFF" }} animate={running ? { y: "0%", color: "#0A1E3F" } : {}}
                  transition={{ y: { duration: 0.7, delay: 0.7 + i * 0.03, ease: E }, color: { duration: 0.6, delay: 0.9, ease: IO } }}>
                  {ch}
                </motion.span>
              ))}
            </span>
            <motion.span className="text-[22px] font-medium text-ink-2 md:text-[26px]"
              initial={{ opacity: 0, x: -8 }} animate={running ? { opacity: 1, x: 0 } : {}} transition={{ duration: 0.6, delay: 1.1, ease: E }}>
              Dental
            </motion.span>
          </div>
          <motion.p className="mt-5 text-[13px] font-semibold uppercase tracking-[0.2em] text-brand"
            initial={{ opacity: 0, y: 6 }} animate={running ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, delay: 1.2, ease: E }}>
            South Austin · Since 2011
          </motion.p>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
