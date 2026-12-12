"use client";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Button } from "./Button";
import { createEngine, type Draw, type Engine } from "./introParticles";

/**
 * Cinematic opening. A dark studio with letterbox bars; a slate names the clinic; a beam of
 * first light flickers on, dust drifts in it, and thousands of motes condense into the
 * Brightside mark. The name passes *through* the mark: the sun is behind the letters, the smile
 * in front. Scrolling lifts the bars and turns the studio lights up: night becomes morning.
 * Layers (back to front): studio shader → sun particles → name → smile particles → dust → bars → copy.
 */

/* ── geometry shared by both particle layers ── */
const geo = (W: number, H: number, mobile: boolean) => {
  const S = mobile ? Math.min(W * 0.92, H * 0.42) : Math.min(W * 0.46, H * 0.62);
  return { S, cx: W / 2, cy: H * (mobile ? 0.44 : 0.47) };
};
const drawSun: Draw = (x, W, H, mobile) => {
  const { S, cx, cy } = geo(W, H, mobile);
  x.fillStyle = "rgb(255,0,0)";
  x.beginPath(); x.arc(cx, cy, S * 0.2, Math.PI, 0); x.closePath(); x.fill();
  x.strokeStyle = "rgb(255,0,0)"; x.lineCap = "round"; x.lineWidth = Math.max(2, S * 0.02);
  for (let i = 0; i < 7; i++) {
    const a = Math.PI + (i + 1) * (Math.PI / 8);
    x.beginPath(); x.moveTo(cx + Math.cos(a) * S * 0.27, cy + Math.sin(a) * S * 0.27); x.lineTo(cx + Math.cos(a) * S * 0.35, cy + Math.sin(a) * S * 0.35); x.stroke();
  }
  return { sunX: cx, sunY: cy };
};
const drawSmile: Draw = (x, W, H, mobile) => {
  const { S, cx, cy } = geo(W, H, mobile);
  x.strokeStyle = "rgb(0,255,0)"; x.lineCap = "round"; x.lineWidth = Math.max(3, S * 0.045);
  x.beginPath(); x.moveTo(cx - S * 0.5, cy + S * 0.02);
  x.bezierCurveTo(cx - S * 0.3, cy + S * 0.4, cx + S * 0.3, cy + S * 0.4, cx + S * 0.5, cy + S * 0.02); x.stroke();
  return { sunX: cx, sunY: cy };
};

/* ── studio: background shader + dust in the beam (after the Alba study) ── */
const COMMON = `
precision mediump float;
uniform vec2 uRes,uM;uniform float uT,uDark,uBeam,uPush;
float beamAt(vec2 p){vec2 src=vec2(-.62+uM.x*.05,.98);vec2 dir=normalize(vec2(.03,-.06)-src);vec2 d=p-src;
 float al=dot(d,dir),pe=abs(d.x*dir.y-d.y*dir.x),w=.06+al*.24;
 return (1.-smoothstep(w*.2,w,pe))*smoothstep(0.,.3,al)*exp(-al*.45);}
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
`;
const BG_V = `attribute vec2 aQ;void main(){gl_Position=vec4(aQ,0.,1.);}`;
const BG_F = COMMON + `void main(){
 vec2 uv=gl_FragCoord.xy/uRes;vec2 p=(gl_FragCoord.xy-.5*uRes)/uRes.y;
 // morning: the brand sky, lighter toward the horizon
 vec3 L=mix(vec3(1.,1.,1.),vec3(.80,.88,1.),smoothstep(.15,1.,uv.y));
 L+=vec3(1.,.86,.6)*.10*exp(-dot((p-vec2(0.,-.02))*vec2(1.,2.2),(p-vec2(0.,-.02))*vec2(1.,2.2))*3.);
 // night studio: deep navy, darker at the edges
 vec3 D=mix(vec3(.035,.075,.17),vec3(.012,.025,.06),clamp(length(p*vec2(.75,1.))*1.1,0.,1.));
 float b=beamAt(p);
 float hz=fbm(vec2(p.x*3.+uT*.03,p.y*2.-uT*.06));
 vec2 pp=(p-vec2(.0,-.36))*vec2(1.,3.4);float pool=exp(-dot(pp,pp)*4.);
 vec3 warm=vec3(1.,.9,.72);
 vec3 dk=D+warm*(b*(.18+.5*hz)+pool*.08)*uBeam;
 vec3 col=mix(L,dk,uDark);
 float vg=smoothstep(.45,1.2,length(p*vec2(.85,1.1)));
 col*=1.-vg*.6*uDark;
 col+=(hs(gl_FragCoord.xy+floor(uT*24.)*17.)-.5)*mix(.01,.035,uDark);
 gl_FragColor=vec4(col,1.);}`;
const PT_V = COMMON + `attribute vec4 aP;varying float vA,vB;
void main(){float z=aP.z;
 vec2 q=fract(aP.xy+vec2(sin(aP.w*6.2831+uT*.07)*.015,uT*(.004+.01*aP.w)*mix(.5,1.5,z)));
 float asp=uRes.x/uRes.y;vec2 p=(q-.5)*vec2(asp*1.15,1.15);
 p*=1.+uPush*mix(.1,1.,z);p+=uM*mix(.012,.08,z);
 float b=beamAt(p);
 float blur=abs(z-.55)*1.4;
 gl_PointSize=(mix(1.3,4.,z)+blur*14.)*uRes.y/900.;
 vA=(.05+1.5*b)/(1.+blur*3.)*uBeam*uDark;vB=blur;
 gl_Position=vec4(p.x*2./asp,p.y*2.,0.,1.);}`;
const PT_F = `precision mediump float;varying float vA,vB;
void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;
 float bl=clamp(vB*1.6,0.,1.);float d=1.-smoothstep(mix(.12,.78,bl),1.,r);
 float ring=bl*smoothstep(.7,.92,r)*(1.-smoothstep(.92,1.,r))*.35;
 float k=(d+ring)*vA;gl_FragColor=vec4(vec3(1.,.93,.8)*k,k);}`;

type CS = { dark: number; beam: number; push: number; mx: number; my: number; tx: number; ty: number };

function makeStudio(cv: HTMLCanvasElement, cs: CS, count: number) {
  const gl = cv.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const sh = (t: number, s: string) => { const o = gl.createShader(t)!; gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o) || "shader"); return o; };
  const mk = (v: string, f: string) => { const p = gl.createProgram()!; gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("link"); return p; };
  const names = ["uRes", "uM", "uT", "uDark", "uBeam", "uPush"] as const;
  const U = (p: WebGLProgram) => Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(p, n)])) as Record<(typeof names)[number], WebGLUniformLocation | null>;
  const bg = mk(BG_V, BG_F), bgU = U(bg), bgB = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, bgB); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const pt = mk(PT_V, PT_F), ptU = U(pt), ptB = gl.createBuffer(), data = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) { data[i * 4] = Math.random(); data[i * 4 + 1] = Math.random(); data[i * 4 + 2] = Math.pow(Math.random(), 0.8) * 0.85; data[i * 4 + 3] = Math.random(); }
  gl.bindBuffer(gl.ARRAY_BUFFER, ptB); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  const aQ = gl.getAttribLocation(bg, "aQ"), aP = gl.getAttribLocation(pt, "aP");
  const set = (u: ReturnType<typeof U>, t: number) => {
    gl.uniform2f(u.uRes, cv.width, cv.height); gl.uniform2f(u.uM, cs.mx, cs.my); gl.uniform1f(u.uT, t);
    gl.uniform1f(u.uDark, cs.dark); gl.uniform1f(u.uBeam, cs.beam); gl.uniform1f(u.uPush, cs.push);
  };
  const coarse = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 700;
  const dpr = coarse ? 0.5 : 0.75; // soft haze: render under-res, CSS scales it up
  return {
    resize() { const w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } gl.viewport(0, 0, cv.width, cv.height); },
    draw(t: number) {
      gl.disable(gl.BLEND); gl.useProgram(bg); set(bgU, t); gl.bindBuffer(gl.ARRAY_BUFFER, bgB);
      gl.enableVertexAttribArray(aQ); gl.vertexAttribPointer(aQ, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disableVertexAttribArray(aQ);
      if (cs.dark * cs.beam < 0.003) return;
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(pt); set(ptU, t); gl.bindBuffer(gl.ARRAY_BUFFER, ptB);
      gl.enableVertexAttribArray(aP); gl.vertexAttribPointer(aP, 4, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.POINTS, 0, count); gl.disableVertexAttribArray(aP);
    },
    destroy() { gl.getExtension("WEBGL_lose_context")?.loseContext(); },
  };
}

const LETTERS = "Brightside".split("");

function isSoftwareGL() {
  try {
    const gl = document.createElement("canvas").getContext("webgl");
    if (!gl) return true;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const r = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return /swiftshader|llvmpipe|software|basic render/i.test(r);
  } catch { return true; }
}
function cpuSlow() {
  const t = performance.now(); let x = 0;
  for (let i = 0; i < 400000; i++) x += Math.sqrt(i) * Math.sin(i);
  return performance.now() - t > 28 + (x > Infinity ? 1 : 0);
}

export default function HeroCine() {
  const root = useRef<HTMLElement>(null);
  const studio = useRef<HTMLCanvasElement>(null);
  const back = useRef<HTMLCanvasElement>(null);
  const front = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<"pending" | "cine" | "static">("pending");

  useEffect(() => {
    const ok = !window.matchMedia("(prefers-reduced-motion: reduce)").matches && !!document.createElement("canvas").getContext("webgl");
    setMode(ok ? "cine" : "static");
  }, []);

  useEffect(() => {
    if (mode !== "cine" || !root.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const el = root.current, html = document.documentElement;
    const q = gsap.utils.selector(el);
    const mobile = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 700;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const cs: CS = { dark: 1, beam: 0, push: 0, mx: 0, my: 0, tx: 0, ty: 0 };

    // Lite mode: software-rendered WebGL or a slow CPU gets the same film with CSS light instead of shaders
    const force = location.search.includes("gl=force");
    let lite = !force && (isSoftwareGL() || cpuSlow());
    if (lite) el.classList.add("hc-lite");

    let st: ReturnType<typeof makeStudio> = null;
    try { st = !lite && studio.current ? makeStudio(studio.current, cs, mobile ? 220 : 480) : null; } catch { st = null; }

    // the mark: sun (+ stars) behind the name, smile in front of it
    const common = { blend: "normal" as const, rise: 0, gatherAt: 1.7, bloom: mobile ? 0 : 0.04 };
    let eb: Engine | null = null, ef: Engine | null = null;
    try {
      if (lite) throw 0;
      if (back.current) eb = createEngine(back.current, { ...common, draw: drawSun, scatter: "sky", count: [3200, 9000], ambientShare: 0.45,
        colors: [[1, 0.78, 0.36], [1, 0.78, 0.36], [1, 0.78, 0.36]], ambient: [[0.95, 0.96, 1], [1, 0.86, 0.6]] });
      if (front.current) ef = createEngine(front.current, { ...common, draw: drawSmile, scatter: "sky", count: [1400, 3600], ambientShare: 0.04,
        colors: [[0.55, 0.76, 1], [0.55, 0.76, 1], [0.55, 0.76, 1]], ambient: [[0.6, 0.78, 1], [0.6, 0.78, 1]] });
    } catch { eb = ef = null; }
    eb?.start(); ef?.start();

    const W0 = [255, 255, 255], W1 = [10, 30, 63];
    const word = el.querySelector<HTMLElement>(".hc-word");
    const applyDark = () => {
      const d = cs.dark;
      if (word) word.style.color = `rgb(${W1.map((v, i) => Math.round(v + (W0[i] - v) * d)).join(",")})`;
      html.toggleAttribute("data-night", d > 0.5);
      el.style.setProperty("--dk", d.toFixed(3));
    };
    applyDark();

    // render loop (paused off screen)
    let raf = 0, run = false;
    const t0 = performance.now();
    let last = 0; const dts: number[] = [];
    const goLite = () => {
      lite = true; el.classList.add("hc-lite");
      eb?.destroy(); ef?.destroy(); st?.destroy(); eb = ef = null; st = null;
    };
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const t = (now - t0) / 1000;
      // runtime governor: if the first frames are slow, drop to lite instead of stuttering
      if (!lite && !force && dts.length < 8) {
        if (last) dts.push(now - last);
        last = now;
        if (dts.length === 8) { const m = [...dts].sort((a, b) => a - b)[4]; if (m > 45) goLite(); }
      }
      if (!fine) { cs.tx = Math.sin(t * 0.25) * 0.45; cs.ty = Math.cos(t * 0.2) * 0.25; }
      cs.mx += (cs.tx - cs.mx) * 0.05; cs.my += (cs.ty - cs.my) * 0.05;
      st?.draw(t);
    };
    const rs = () => st?.resize(); rs(); window.addEventListener("resize", rs);
    const io = new IntersectionObserver(([e]) => {
      const v = e.isIntersecting; eb?.pause(!v); ef?.pause(!v);
      if (v && !run) { run = true; raf = requestAnimationFrame(loop); } else if (!v && run) { run = false; cancelAnimationFrame(raf); }
    });
    io.observe(el);
    const onMove = (e: PointerEvent) => { cs.tx = (e.clientX / innerWidth - 0.5) * 2; cs.ty = -(e.clientY / innerHeight - 0.5) * 2; };
    if (fine) window.addEventListener("pointermove", onMove, { passive: true });

    const ctx = gsap.context(() => {
      // ── the opening, like a film: slate, the light flickers on, the mark condenses, the name rises
      const intro = gsap.timeline({ defaults: { ease: "expo.out" } });
      if (lite) intro.timeScale(2.2);
      intro.fromTo(q(".hc-slate"), { opacity: 0, letterSpacing: "0.55em" }, { opacity: 1, letterSpacing: "0.32em", duration: 1.6, ease: "power2.out" }, 0.2)
        .to(cs, { beam: 0.6, duration: 0.06, ease: "none" }, 1.45).to(cs, { beam: 0.08, duration: 0.1, ease: "none" }, 1.52)
        .to(cs, { beam: 0.85, duration: 0.05, ease: "none" }, 1.66).to(cs, { beam: 0.3, duration: 0.08, ease: "none" }, 1.72)
        .to(cs, { beam: 1, duration: 1.5, ease: "power2.out" }, 1.82)
        .to(q(".hc-slate"), { opacity: 0, y: -12, duration: 0.7, ease: "power2.in" }, 2.5)
        .fromTo(q(".hc-word span"), { yPercent: 105, opacity: 0.01, filter: "blur(16px)" }, { yPercent: 0, opacity: 1, filter: "blur(0px)", duration: 1.4, stagger: 0.07 }, 3.0)
        .fromTo(q(".hc-copy > p"), { y: 14 }, { y: 0, duration: 1 }, 0.3)
        .fromTo(q(".hc-copy > div"), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1, stagger: 0.08 }, 3.5)
        .fromTo(q(".hc-sweep"), { backgroundPosition: "100% 0" }, { backgroundPosition: "0% 0", duration: 2.4, ease: "power2.inOut" }, 3.6)
        .add(() => { gsap.fromTo(q(".hc-sweep"), { backgroundPosition: "100% 0" }, { backgroundPosition: "0% 0", duration: 2.6, ease: "power2.inOut", repeat: -1, repeatDelay: 6.5 }); }, "+=3");
      // anyone who starts scrolling gets the film at 4x
      const hurry = () => { if (intro.progress() < 1) { intro.timeScale(4); eb?.advance(1.6); ef?.advance(1.6); } };
      const evs = ["wheel", "touchstart", "keydown"] as const;
      evs.forEach((ev) => window.addEventListener(ev, hurry, { passive: true, once: true }));

      // ── scroll: the bars lift, the studio lights come up, the name passes through the mark
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.8 } });
      tl.to(q(".hc-bars i"), { scaleY: 0, duration: 0.16, ease: "none" }, 0)
        .to(cs, { dark: 0, duration: 0.36, ease: "power1.inOut", onUpdate: applyDark }, 0.1)
        .to(cs, { push: 1, duration: 1, ease: "none" }, 0)
        .fromTo(q(".hc-word"), { xPercent: mobile ? 0 : 6 }, { xPercent: mobile ? -4 : -14, duration: 1, ease: "none" }, 0)
        .to(q(".hc-word span"), { y: (i: number) => [-8, 6, -4, 9, -6, 5, -9, 4, -5, 7][i] + "%", duration: 1, ease: "none" }, 0)
        .to(q(".hc-mark"), { rotate: 6, y: mobile ? "4vh" : "7vh", scale: 0.86, duration: 1, ease: "none" }, 0)
        .to(q(".hc-copy"), { opacity: 0, y: -20, duration: 0.25, ease: "none" }, 0)
        .fromTo(q(".hc-tag .ln > span"), { yPercent: 110, y: 0 }, { yPercent: 0, y: 0, duration: 0.25, stagger: 0.08, ease: "power2.out" }, 0.45)
        .fromTo(q(".hc-tag"), { y: 30 }, { y: 0, duration: 0.5, ease: "none" }, 0.45);
    }, el);

    return () => {
      ctx.revert(); io.disconnect(); cancelAnimationFrame(raf);
      window.removeEventListener("resize", rs); window.removeEventListener("pointermove", onMove);
      eb?.destroy(); ef?.destroy(); st?.destroy();
      html.removeAttribute("data-night");
    };
  }, [mode]);

  const cine = mode !== "static";

  return (
    <section ref={root} id="top" aria-label="Brightside Dental" className={cine ? "hc hc-cine relative h-[200vh] md:h-[260vh]" : "hc relative"}>
      <div className={cine ? "hc-stage sticky top-0 h-[100svh] overflow-hidden bg-[#040B1C]" : "hc-stage relative overflow-hidden bg-[linear-gradient(180deg,#CFE3FF,#FFFFFF)] pb-16 pt-28"}>
        {cine && <div aria-hidden className="hc-litebg absolute inset-0" />}
        {cine && <canvas ref={studio} aria-hidden className="absolute inset-0 h-full w-full" />}

        {/* tagline, revealed as the lights come up */}
        <p className="hc-tag absolute inset-x-0 top-[13%] z-[3] mx-auto w-[min(92vw,820px)] text-center font-display text-[clamp(30px,4.2vw,58px)] font-medium leading-[1.04] tracking-[-0.035em] text-ink" aria-hidden={cine}>
          <span className="ln block overflow-hidden pb-[0.06em]"><span className="block">The <em className="accent not-italic">bright</em> side</span></span>
          <span className="ln block overflow-hidden pb-[0.06em]"><span className="block">of the dental chair.</span></span>
        </p>

        <div className="hc-mark absolute inset-0">
          {cine && <canvas ref={back} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />}
          {!cine && (
            <svg aria-hidden viewBox="0 0 120 70" className="mx-auto mt-40 block h-28 w-48">
              <path d="M36 40a24 24 0 0 1 48 0Z" fill="#FFC65C" />
              <path d="M6 41c16 26 92 26 108 0" fill="none" stroke="#2F6BFF" strokeWidth="6" strokeLinecap="round" />
            </svg>
          )}
          {cine && (
            <svg aria-hidden viewBox="0 0 240 150" className="hc-litemark pointer-events-none absolute left-1/2 top-[37%] w-[min(64vw,560px)]">
              <defs><radialGradient id="hcg" cx="50%" cy="60%" r="50%"><stop offset="0" stopColor="#FFE3A3" stopOpacity=".9" /><stop offset="1" stopColor="#FFC65C" stopOpacity="0" /></radialGradient></defs>
              <circle cx="120" cy="80" r="66" fill="url(#hcg)" opacity=".5" />
              {[...Array(7)].map((_, i) => { const a = Math.PI * (0.12 + i * 0.127); return <path key={i} d={`M${120 - Math.cos(a) * 58} ${84 - Math.sin(a) * 58}L${120 - Math.cos(a) * 76} ${84 - Math.sin(a) * 76}`} stroke="#FFC65C" strokeWidth="5" strokeLinecap="round" />; })}
              <path d="M76 84a44 44 0 0 1 88 0Z" fill="#FFC65C" />
              <path d="M40 98c30 44 130 44 160 0" fill="none" stroke="#8CC2FF" strokeWidth="9" strokeLinecap="round" />
            </svg>
          )}
          {/* light glinting across the mark */}
          {cine && <i aria-hidden className="hc-sweep pointer-events-none absolute inset-0" />}
        </div>

        <div className={`${cine ? "absolute inset-x-0 top-[50%] h-0 md:top-[52%]" : "relative mt-6"} z-[2] flex items-center justify-center`}>
          <h1 className="hc-word m-0 flex whitespace-nowrap font-display text-[19vw] font-medium leading-[0.85] tracking-[-0.05em] text-ink md:text-[clamp(96px,15.5vw,260px)]" aria-label="Brightside Dental, Austin">
            {LETTERS.map((l, i) => <span key={i} className="inline-block">{l}</span>)}
          </h1>
        </div>

        {cine && <canvas ref={front} aria-hidden className="hc-mark pointer-events-none absolute inset-0 z-[3] h-full w-full" />}

        {cine && <div aria-hidden className="hc-bars pointer-events-none absolute inset-0 z-[5]"><i className="absolute inset-x-0 top-0 h-[7.5svh] origin-top bg-[#02060F] max-md:h-[5svh]" /><i className="absolute inset-x-0 bottom-0 h-[7.5svh] origin-bottom bg-[#02060F] max-md:h-[5svh]" /></div>}
        {cine && (
          <p aria-hidden className="hc-slate pointer-events-none absolute inset-x-0 top-1/2 z-[6] m-0 -translate-y-1/2 text-center text-[12px] uppercase tracking-[0.32em] text-[#E6EEFF] opacity-0">
            Brightside Dental
            <b className="mt-3 block font-serif text-[clamp(22px,2.4vw,32px)] font-normal normal-case italic tracking-normal text-white">South Lamar, Austin · since 2011</b>
          </p>
        )}

        {/* first frame: who, where, and the two actions */}
        <div className={`hc-copy ${cine ? "absolute inset-x-0 bottom-0 z-[6] pb-[calc(7.5svh+18px)] max-md:pb-[calc(5svh+92px)]" : "relative mt-10"} grid grid-cols-1 items-end gap-4 px-[max(5vw,20px)] text-[14px] md:grid-cols-[1fr_auto_1fr] md:gap-6`}>
          <p className="m-0 max-w-[32ch]">Family dentistry on South Lamar, Austin. Same-week appointments, prices before treatment, and a team that explains things.</p>
          <div aria-hidden className="hc-hint hidden flex-col items-center gap-2 text-[12px] md:flex">Scroll<i className="block h-9 w-px" /></div>
          <div className="hidden flex-wrap justify-end gap-2.5 md:flex">
            <Button href="/services" variant="secondary" className="hc-ghost">See services &amp; prices</Button>
            <Button href="/contact#book" arrow className="hc-solid">Book a visit</Button>
          </div>
        </div>
      </div>
    </section>
  );
}
