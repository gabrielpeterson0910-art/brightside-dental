"use client";
import { useEffect, useRef } from "react";
import { createEngine, type Draw, type Engine } from "./introParticles";

/**
 * Page-hero signature: the same dawn light as the intro gathers into what the page is about
 * (a tooth for Services, a map pin for Contact). Stir it with the cursor or a finger;
 * it drifts apart as you scroll away. Paused off screen; skipped for reduced motion.
 */

// glyphs are drawn in pure channels: red = gold accents, green = brand blue lines, blue = sky fill
const place = (W: number, H: number, mobile: boolean) =>
  mobile ? { cx: W * 0.8, cy: Math.max(150, H * 0.24), S: Math.min(W * 0.3, 120) } : { cx: W * 0.79, cy: H * 0.44, S: Math.min(H * 0.5, 340) };

function star(x: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  x.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? r * 0.28 : r;
    x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
  }
  x.closePath(); x.fill();
}

const tooth: Draw = (x, W, H, mobile) => {
  const { cx, cy, S } = place(W, H, mobile);
  const s = S / 100, ox = cx - 50 * s, oy = cy - 52 * s;
  const P = (px: number, py: number) => [ox + px * s, oy + py * s] as const;
  x.lineJoin = "round"; x.lineCap = "round";
  x.strokeStyle = "rgb(0,255,0)"; x.lineWidth = Math.max(2, 4.2 * s);
  x.beginPath();
  x.moveTo(...P(50, 18));
  x.bezierCurveTo(...P(40, 10), ...P(14, 6), ...P(12, 32));
  x.bezierCurveTo(...P(10, 50), ...P(20, 58), ...P(24, 74));
  x.bezierCurveTo(...P(27, 88), ...P(30, 100), ...P(37, 100));
  x.bezierCurveTo(...P(45, 100), ...P(43, 74), ...P(50, 72));
  x.bezierCurveTo(...P(57, 74), ...P(55, 100), ...P(63, 100));
  x.bezierCurveTo(...P(70, 100), ...P(73, 88), ...P(76, 74));
  x.bezierCurveTo(...P(80, 58), ...P(90, 50), ...P(88, 32));
  x.bezierCurveTo(...P(86, 6), ...P(60, 10), ...P(50, 18));
  x.closePath(); x.stroke();
  // inner shine
  x.strokeStyle = "rgb(0,0,255)"; x.lineWidth = Math.max(1.5, 3 * s);
  x.beginPath(); x.moveTo(...P(24, 34)); x.bezierCurveTo(...P(25, 24), ...P(32, 19), ...P(40, 21)); x.stroke();
  // sparkles
  x.fillStyle = "rgb(255,0,0)";
  star(x, ...P(92, 6), 13 * s); star(x, ...P(104, 30), 6 * s); star(x, ...P(4, 82), 5 * s);
  const [sx, sy] = P(92, 6);
  return { sunX: sx, sunY: sy };
};

const pin: Draw = (x, W, H, mobile) => {
  const { cx, cy, S } = place(W, H, mobile);
  const s = S / 100, ox = cx - 50 * s, oy = cy - 50 * s;
  const P = (px: number, py: number) => [ox + px * s, oy + py * s] as const;
  x.lineJoin = "round"; x.lineCap = "round";
  // ground rings
  x.strokeStyle = "rgb(0,0,255)"; x.lineWidth = Math.max(1.5, 2.2 * s);
  for (const r of [1, 1.7]) { x.beginPath(); x.ellipse(...P(50, 92), 26 * s * r, 7 * s * r, 0, 0, Math.PI * 2); x.stroke(); }
  // pin
  x.strokeStyle = "rgb(0,255,0)"; x.lineWidth = Math.max(2, 4.4 * s);
  x.beginPath();
  x.moveTo(...P(50, 90));
  x.bezierCurveTo(...P(44, 78), ...P(22, 58), ...P(22, 36));
  x.bezierCurveTo(...P(22, 18), ...P(36, 6), ...P(50, 6));
  x.bezierCurveTo(...P(64, 6), ...P(78, 18), ...P(78, 36));
  x.bezierCurveTo(...P(78, 58), ...P(56, 78), ...P(50, 90));
  x.closePath(); x.stroke();
  // the sun inside the pin
  x.fillStyle = "rgb(255,0,0)";
  x.beginPath(); x.arc(...P(50, 36), 11 * s, 0, Math.PI * 2); x.fill();
  const [sx, sy] = P(50, 36);
  return { sunX: sx, sunY: sy };
};

const GLYPHS = { tooth, pin };

export default function LightGlyph({ glyph, className }: { glyph: keyof typeof GLYPHS; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let engine: Engine | null = null;
    try {
      engine = createEngine(c, {
        draw: GLYPHS[glyph],
        count: [2600, 7000],
        blend: "normal",
        colors: [[1, 0.7, 0.22], [0.15, 0.38, 0.93], [0.42, 0.66, 1]],
        ambient: [[0.5, 0.72, 1], [1, 0.78, 0.4]],
        bloom: 0.02,
        alpha: 0.95,
        gatherAt: 0.35,
        horizon: 0.7,
        ambientShare: 0.22,
        rise: 0,
      });
    } catch { engine = null; }
    if (!engine) return;
    c.dataset.ready = "1";
    engine.start();
    const e = engine;
    const io = new IntersectionObserver(([en]) => e.pause(!en.isIntersecting));
    io.observe(c);
    const onScroll = () => {
      const r = c.getBoundingClientRect();
      e.setSpread(Math.min(1, Math.max(0, -r.top / (r.height * 0.8))));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { io.disconnect(); window.removeEventListener("scroll", onScroll); e.destroy(); };
  }, [glyph]);
  return <canvas ref={ref} aria-hidden className={className} />;
}
