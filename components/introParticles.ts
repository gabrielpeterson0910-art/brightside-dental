/**
 * "First light" particle engine for the Brightside intro.
 * Thousands of motes of dawn light drift over the night, react to the pointer,
 * then gather into the Brightside mark (sun, smile, tile) and wordmark.
 * Raw WebGL points with additive blending; physics on the CPU (Float32Arrays).
 */

type RGB = [number, number, number];
/** Draw a glyph in pure red / green / blue on the 2D context; returns the "sun" point bursts start from. */
export type Draw = (x: CanvasRenderingContext2D, W: number, H: number, mobile: boolean) => { sunX: number; sunY: number };
type Opts = {
  onReady?: () => void;
  draw?: Draw;                       // default: the Brightside lockup
  count?: [number, number];          // [mobile, desktop]
  blend?: "add" | "normal";          // additive for night, normal for light backgrounds
  colors?: [RGB, RGB, RGB];          // colour per channel (red, green, blue)
  ambient?: [RGB, RGB];
  bloom?: number;                    // bloom pass alpha
  alpha?: number;                    // overall brightness
  gatherAt?: number;                 // seconds before particles start to gather
  horizon?: number;                  // where the mist sits (fraction of height)
  ambientShare?: number;             // fraction of particles left drifting
  rise?: number;                     // px/s the mist drifts upward (0 for long-lived scenes)
  progress?: () => number;           // scroll-driven: 0..1 replaces the clock for gathering
  scatter?: "horizon" | "sky";       // initial layout: mist on the horizon, or stars across the sky
};
export type Engine = { start: () => void; burst: () => void; destroy: () => void; setSpread: (v: number) => void; pause: (p: boolean) => void; advance: (sec: number) => void };

const VS = `
attribute vec2 a_pos; attribute float a_size; attribute vec4 a_col;
uniform vec2 u_res; uniform float u_dpr; uniform float u_scale; uniform float u_alpha;
varying vec4 v_col;
void main(){
  vec2 c = (a_pos / u_res) * 2.0 - 1.0;
  gl_Position = vec4(c.x, -c.y, 0.0, 1.0);
  gl_PointSize = a_size * u_dpr * u_scale;
  v_col = vec4(a_col.rgb, a_col.a * u_alpha);
}`;
const FS = `
precision mediump float;
varying vec4 v_col;
void main(){
  vec2 p = gl_PointCoord - 0.5;
  float d = length(p);
  float core = smoothstep(0.5, 0.0, d);
  float a = core * core * v_col.a;
  gl_FragColor = vec4(v_col.rgb * a, a);
}`;

// palette (linear-ish 0..1)
const GOLD: [number, number, number] = [1.0, 0.82, 0.45];
const SUN: [number, number, number] = [1.0, 0.9, 0.62];
const SKY: [number, number, number] = [0.55, 0.78, 1.0];
const WHITE: [number, number, number] = [0.93, 0.96, 1.0];

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src); gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "shader");
  return s;
}

/** Draw the lockup offscreen and sample points, tagged by colour channel. */
const lockup = (family: string): Draw => (x, W, H, mobile) => {
  const text = "Brightside";
  // fit: mark (square of size S) + gap + text, within 84% of width
  let fs = Math.min(H * 0.13, 128);
  x.font = `600 ${fs}px ${family}`;
  let tw = x.measureText(text).width;
  let S = fs * 1.12, gap = fs * 0.32;
  const maxW = W * (mobile ? 0.9 : 0.78);
  const scale = Math.min(1, maxW / (S + gap + tw));
  fs *= scale; S *= scale; gap *= scale;
  x.font = `600 ${fs}px ${family}`;
  tw = x.measureText(text).width;
  const total = S + gap + tw;
  const left = (W - total) / 2;
  const cy = H * 0.44;

  // tile outline -> green, sun -> red, smile -> green, text -> blue
  const tx = left, ty = cy - S / 2, r = S * 0.29;
  x.lineCap = "round"; x.lineJoin = "round";
  x.strokeStyle = "rgb(0,255,0)"; x.lineWidth = Math.max(1.5, S * 0.035);
  x.beginPath(); x.roundRect(tx, ty, S, S, r); x.stroke();
  // sun: half disc sitting on the tile's horizon (y = 0.6 S)
  const hz = ty + S * 0.6, sr = S * 0.225, scx = tx + S / 2;
  x.fillStyle = "rgb(255,0,0)";
  x.beginPath(); x.arc(scx, hz, sr, Math.PI, 0); x.closePath(); x.fill();
  // smile
  x.strokeStyle = "rgb(0,255,0)"; x.lineWidth = Math.max(2, S * 0.065);
  x.beginPath(); x.moveTo(tx + S * 0.175, hz + S * 0.012);
  x.bezierCurveTo(tx + S * 0.3, hz + S * 0.22, tx + S * 0.7, hz + S * 0.22, tx + S * 0.825, hz + S * 0.012); x.stroke();
  // wordmark
  x.fillStyle = "rgb(0,0,255)"; x.textBaseline = "middle";
  x.fillText(text, left + S + gap, cy + fs * 0.04);

  return { sunX: scx, sunY: hz };
};

function sample(W: number, H: number, draw: Draw, mobile: boolean) {
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const x = c.getContext("2d", { willReadFrequently: true })!;
  const { sunX, sunY } = draw(x, W, H, mobile);
  const d = x.getImageData(0, 0, W, H).data;
  const pts: { x: number; y: number; k: 0 | 1 | 2 }[] = [];
  const step = mobile ? 2 : 2;
  for (let y = 0; y < H; y += step) {
    for (let xx = 0; xx < W; xx += step) {
      const i = (y * W + xx) * 4;
      const R = d[i], G = d[i + 1], B = d[i + 2];
      if (R + G + B < 200) continue;
      const k: 0 | 1 | 2 = R >= G && R >= B ? 0 : G >= B ? 1 : 2;
      pts.push({ x: xx + (Math.random() - 0.5) * step, y: y + (Math.random() - 0.5) * step, k });
    }
  }
  // shuffle
  for (let i = pts.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [pts[i], pts[j]] = [pts[j], pts[i]]; }
  return { pts, sunX, sunY };
}

export function createEngine(canvas: HTMLCanvasElement, opts: Opts = {}): Engine | null {
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const mobile = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 700;
  const DPR = Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.5);
  const rect0 = canvas.getBoundingClientRect();
  const W = Math.max(1, rect0.width), H = Math.max(1, rect0.height);
  canvas.width = W * DPR; canvas.height = H * DPR;
  canvas.style.width = W + "px"; canvas.style.height = H + "px";

  const prog = gl.createProgram()!;
  gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog); gl.useProgram(prog);
  const uRes = gl.getUniformLocation(prog, "u_res"), uDpr = gl.getUniformLocation(prog, "u_dpr");
  const uScale = gl.getUniformLocation(prog, "u_scale"), uAlpha = gl.getUniformLocation(prog, "u_alpha");
  gl.enable(gl.BLEND);
  if (opts.blend === "normal") gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); else gl.blendFunc(gl.ONE, gl.ONE);
  const [C0, C1, C2] = opts.colors ?? [SUN, SKY, WHITE];
  const [A0, A1] = opts.ambient ?? [SKY, GOLD];
  const ALPHA = opts.alpha ?? 1, BLOOM = opts.bloom ?? 0.045;
  gl.viewport(0, 0, canvas.width, canvas.height);

  const N = mobile ? (opts.count?.[0] ?? 6000) : (opts.count?.[1] ?? 15000);
  const STRIDE = 7;
  const buf = new Float32Array(N * STRIDE);
  const vbo = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, buf.byteLength, gl.DYNAMIC_DRAW);
  const F = 4;
  const aPos = gl.getAttribLocation(prog, "a_pos"), aSize = gl.getAttribLocation(prog, "a_size"), aCol = gl.getAttribLocation(prog, "a_col");
  gl.enableVertexAttribArray(aPos); gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, STRIDE * F, 0);
  gl.enableVertexAttribArray(aSize); gl.vertexAttribPointer(aSize, 1, gl.FLOAT, false, STRIDE * F, 2 * F);
  gl.enableVertexAttribArray(aCol); gl.vertexAttribPointer(aCol, 4, gl.FLOAT, false, STRIDE * F, 3 * F);

  // particle state
  const px = new Float32Array(N), py = new Float32Array(N), vx = new Float32Array(N), vy = new Float32Array(N);
  const tx = new Float32Array(N), ty = new Float32Array(N), hx = new Float32Array(N), hy = new Float32Array(N);
  const delay = new Float32Array(N), size = new Float32Array(N), phase = new Float32Array(N), base = new Float32Array(N);
  const hasT = new Uint8Array(N), kind = new Uint8Array(N);
  const cr = new Float32Array(N), cg = new Float32Array(N), cb = new Float32Array(N);

  const horizon = H * (opts.horizon ?? 0.58);
  for (let i = 0; i < N; i++) {
    // scatter as dawn mist, denser near the horizon
    const gy = opts.scatter === "sky" ? Math.pow(Math.random(), 1.35) * H * 1.02 - 10 : horizon + (Math.random() - 0.62) * H * 0.9 * Math.pow(Math.random(), 0.6);
    hx[i] = Math.random() * W; hy[i] = clamp(gy, -20, H + 20);
    px[i] = hx[i]; py[i] = hy[i] + 40 + Math.random() * 60;
    phase[i] = Math.random() * Math.PI * 2;
    size[i] = (mobile ? 1.5 : 1.5) + Math.random() * (mobile ? 2.0 : 2.2);
    base[i] = 0.25 + Math.random() * 0.45;
    const c = Math.random() < 0.55 ? A0 : A1;
    cr[i] = c[0]; cg[i] = c[1]; cb[i] = c[2];
  }

  let sunX = W * 0.3, sunY = H * 0.44;
  let mx = -9999, my = -9999, mActive = 0, lastMove = 0;
  let t0 = 0, raf = 0, started = false, burstAt = -1, spread = 0, paused = false;
  let rect = rect0;

  const family = (getComputedStyle(document.documentElement).getPropertyValue("--font-bricolage") || "sans-serif").trim();
  const ready = opts.draw ? Promise.resolve() : (document.fonts?.load ? document.fonts.load(`600 64px ${family}`) : Promise.resolve()).catch(() => {});
  Promise.race([ready, new Promise((r) => setTimeout(r, 700))]).then(() => {
    const s = sample(W, H, opts.draw ?? lockup(family), mobile);
    sunX = s.sunX; sunY = s.sunY;
    const take = Math.min(s.pts.length, Math.floor(N * (1 - (opts.ambientShare ?? 0.1))));
    for (let i = 0; i < take; i++) {
      const p = s.pts[i];
      tx[i] = p.x; ty[i] = p.y; hasT[i] = 1; kind[i] = p.k;
      // gather order: the sun first, then the smile/tile, then the letters left to right
      const order = opts.draw ? Math.abs(p.y - sunY) / H * 0.6 + (p.k === 0 ? 0 : 0.12) : p.k === 0 ? 0 : p.k === 1 ? 0.18 : 0.32 + ((p.x - W * 0.3) / W) * 0.55;
      delay[i] = clamp(order, 0, 0.9) + Math.random() * 0.35;
      const c = p.k === 0 ? C0 : p.k === 1 ? C1 : C2;
      cr[i] = c[0]; cg[i] = c[1]; cb[i] = c[2];
    }
    opts.onReady?.();
  });

  // map through any CSS transform on the canvas (rect vs layout size)
  const onMove = (e: PointerEvent) => { mx = (e.clientX - rect.left) * (W / rect.width); my = (e.clientY - rect.top) * (H / rect.height); lastMove = performance.now(); };
  const onRect = () => { rect = canvas.getBoundingClientRect(); };
  window.addEventListener("scroll", onRect, { passive: true });
  window.addEventListener("resize", onRect);
  const onLeave = () => { mx = -9999; my = -9999; };
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerdown", onMove, { passive: true });
  window.addEventListener("pointerleave", onLeave);

  const R = mobile ? 90 : 140;
  const GATHER = opts.gatherAt ?? 0.9, GDUR = 1.5, RISE = opts.rise ?? 4;
  const PROG = opts.progress;

  let last = 0;
  const frame = (now: number) => {
    if (paused) { raf = 0; last = 0; return; }
    raf = requestAnimationFrame(frame);
    // normalise to 60fps steps so 120Hz screens and slow devices animate at the same pace
    const st = last ? clamp((now - last) / 16.667, 0.25, 3) : 1; last = now;
    const damp = Math.pow(0.82, st);
    const t = (now - t0) / 1000;
    // pointer influence fades in/out smoothly
    const recent = now - lastMove < 900 && mx > -999;
    mActive += ((recent ? 1 : 0) - mActive) * Math.min(1, 0.08 * st);
    const bt = burstAt > 0 ? (now - burstAt) / 1000 : -1;
    const P = PROG ? PROG() : 0;

    for (let i = 0; i < N; i++) {
      let dx: number, dy: number, k: number;
      const wob = t * 0.35 + phase[i];
      // ambient drift: gentle flow rising off the horizon
      const ax = hx[i] + Math.sin(wob + hy[i] * 0.004) * 26 + Math.sin(t * 0.17 + phase[i] * 3) * 10;
      const ay = hy[i] + Math.cos(wob * 0.8 + hx[i] * 0.003) * 18 - t * RISE;
      if (hasT[i]) {
        const g = PROG ? clamp((P - 0.1 - delay[i] * 0.16) / 0.26) : clamp((t - GATHER - delay[i]) / GDUR);
        const f = easeInOut(g) * (1 - spread);
        const shimmerX = Math.sin(t * 2.1 + phase[i]) * 0.6, shimmerY = Math.cos(t * 1.7 + phase[i]) * 0.6;
        dx = ax + (tx[i] + shimmerX - ax) * f; dy = ay + (ty[i] + shimmerY - ay) * f;
        k = 0.018 + f * 0.11;
      } else { dx = ax; dy = ay; k = 0.02; }

      let fx = (dx - px[i]) * k, fy = (dy - py[i]) * k;

      // pointer: push + swirl, like stirring light
      if (mActive > 0.01) {
        const ddx = px[i] - mx, ddy = py[i] - my;
        const d2 = ddx * ddx + ddy * ddy;
        if (d2 < R * R) {
          const d = Math.sqrt(d2) + 0.001;
          const s = Math.pow(1 - d / R, 2) * 5.2 * mActive;
          fx += (ddx / d) * s - (ddy / d) * s * 0.55;
          fy += (ddy / d) * s + (ddx / d) * s * 0.55;
        }
      }
      // burst: light released up and out from the sun
      if (bt >= 0) {
        const ox = px[i] - sunX, oy = py[i] - sunY; const od = Math.sqrt(ox * ox + oy * oy) + 1;
        const s = 1.6 * Math.exp(-bt * 2.2);
        fx += (ox / od) * s * (0.6 + (phase[i] % 1)); fy += (oy / od) * s * 0.6 - s * 1.1;
      }

      vx[i] = (vx[i] + fx * st) * damp; vy[i] = (vy[i] + fy * st) * damp;
      px[i] += vx[i] * st; py[i] += vy[i] * st;

      // brightness: fade in, twinkle, brighter once formed, speed glow, fade out on burst
      const appear = clamp((t - (phase[i] % 1) * 0.5) / 0.8);
      const formed = hasT[i] ? easeOutCubic(PROG ? clamp((P - 0.1 - delay[i] * 0.16) / 0.26) : clamp((t - GATHER - delay[i]) / GDUR)) * (1 - spread) : 0;
      const speed = Math.min(1, Math.abs(vx[i]) + Math.abs(vy[i])) * 0.25;
      let a = (base[i] * (0.7 + 0.3 * Math.sin(t * 3 + phase[i] * 7)) + formed * 0.75 + speed) * appear;
      if (!hasT[i]) a *= 0.6;
      if (bt >= 0) a *= clamp(1 - bt / 0.9);
      a *= ALPHA;
      const o = i * STRIDE;
      buf[o] = px[i]; buf[o + 1] = py[i];
      buf[o + 2] = size[i] * (hasT[i] ? 1 - formed * 0.15 : 1);
      buf[o + 3] = cr[i]; buf[o + 4] = cg[i]; buf[o + 5] = cb[i]; buf[o + 6] = a;
    }
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(uRes, W, H); gl.uniform1f(uDpr, DPR);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, buf);
    // bloom pass: same points, large and faint, then the crisp pass on top
    gl.uniform1f(uScale, 5.5); gl.uniform1f(uAlpha, BLOOM);
    gl.drawArrays(gl.POINTS, 0, N);
    gl.uniform1f(uScale, 1); gl.uniform1f(uAlpha, 1);
    gl.drawArrays(gl.POINTS, 0, N);
  };

  return {
    start() { if (started) return; started = true; t0 = performance.now(); raf = requestAnimationFrame(frame); },
    burst() { burstAt = performance.now(); },
    setSpread(v: number) { spread = clamp(v); },
    advance(sec: number) { t0 -= sec * 1000; },
    pause(p: boolean) { paused = p; if (!p && started && !raf) raf = requestAnimationFrame(frame); },
    destroy() {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      window.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onRect);
      window.removeEventListener("resize", onRect);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
