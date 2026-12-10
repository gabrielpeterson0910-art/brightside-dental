"use client";
import { motion, useInView, useReducedMotion as useRM, animate } from "motion/react";
import { useEffect, useRef, useState, type ReactNode, type CSSProperties } from "react";

export const EASE = [0.16, 1, 0.3, 1] as const;

/** Reduced-motion flag that is false during SSR/hydration, so markup always matches. */
export function useReducedMotion() {
  const rm = useRM();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted ? !!rm : false;
}

export function Reveal({ children, delay = 0, y = 24, className, as = "div", once = true, amount = 0.25 }: {
  children: ReactNode; delay?: number; y?: number; className?: string; as?: "div" | "li" | "section" | "p" | "span"; once?: boolean; amount?: number;
}) {
  const reduce = useReducedMotion();
  const M = motion[as];
  return (
    <M
      className={className}
      initial={{ opacity: 0, y, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once, amount }}
      transition={{ duration: reduce ? 0.2 : 0.9, ease: EASE, delay }}
    >
      {children}
    </M>
  );
}

/** Clip-path reveal from bottom (images). Observes an unclipped wrapper. */
export function ClipReveal({ children, delay = 0, className, style }: { children: ReactNode; delay?: number; className?: string; style?: CSSProperties }) {
  const reduce = useReducedMotion();
  return (
    <motion.div className="h-full" initial="hide" whileInView="show" viewport={{ once: true, amount: 0.2 }}>
      <motion.div
        className={className}
        style={style}
        variants={{ hide: { clipPath: "inset(100% 0% 0% 0% round 24px)" }, show: { clipPath: "inset(0% 0% 0% 0% round 24px)" } }}
        transition={{ duration: reduce ? 0 : 1.1, ease: EASE, delay: reduce ? 0 : delay }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

type Part = string | { accent: string };

/** Masked word-by-word headline reveal. Parts can mark one accent word. */
export function WordReveal({ parts, className, delay = 0, stagger = 0.06, as = "h2", onLoad = false }: {
  parts: Part[]; className?: string; delay?: number; stagger?: number; as?: "h1" | "h2" | "h3"; onLoad?: boolean;
}) {
  const reduce = useReducedMotion();
  const Tag = motion[as];
  const words: { w: string; accent: boolean }[] = [];
  parts.forEach((p) => {
    if (typeof p === "string") p.split(" ").filter(Boolean).forEach((w) => words.push({ w, accent: false }));
    else p.accent.split(" ").forEach((w) => words.push({ w, accent: true }));
  });
  const label = words.map((x) => x.w).join(" ");
  const trigger = onLoad ? { animate: "show" } : { whileInView: "show", viewport: { once: true, amount: 0.5 } };
  return (
    <Tag className={className} aria-label={label} initial="hide" {...trigger}
      variants={{ show: { transition: { staggerChildren: reduce ? 0 : stagger, delayChildren: delay } } }}>
      {words.map((x, i) => (
        <span key={i} aria-hidden="true" className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom">
          <motion.span
            className={`inline-block ${x.accent ? "accent" : ""}`}
            variants={{ hide: { y: "110%" }, show: { y: "0%", transition: { duration: reduce ? 0 : 0.9, ease: EASE } } }}
          >
            {x.w}
          </motion.span>
          {i < words.length - 1 && " "}
        </span>
      ))}
    </Tag>
  );
}

export function Counter({ to, decimals = 0, suffix = "", prefix = "", duration = 1.2, group = true }: { to: number; decimals?: number; suffix?: string; prefix?: string; duration?: number; group?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, to, { duration, ease: EASE, onUpdate: setVal });
    return () => c.stop();
  }, [inView, to, duration]);
  return <span ref={ref} className="tabular-nums">{prefix}{val.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: group })}{suffix}</span>;
}

/** Tracks cursor for .spot cards */
export function useSpotlight<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    el.addEventListener("pointermove", move);
    return () => el.removeEventListener("pointermove", move);
  }, []);
  return ref;
}
