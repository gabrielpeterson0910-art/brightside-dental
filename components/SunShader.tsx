"use client";
import { useEffect, useRef } from "react";

/**
 * Living dawn light, in a fragment shader.
 * A sun with slow volumetric rays and a breathing corona. The rays lean toward the cursor,
 * the corona swells where you point, and as you scroll the sun sets behind the horizon arc.
 * Soft content, so it renders at reduced resolution; paused when off screen.
 */
const VS = `attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;
const FS = `
precision mediump float;
uniform vec2 u_res; uniform float u_t; uniform vec2 u_sun; uniform vec2 u_m; uniform float u_mi;
uniform float u_set; uniform float u_r; uniform float u_k;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<4;i++){ v+=a*n(p); p*=2.03; a*=.5; } return v; }
vec4 ramp(float f){
  // the brand sun: cream core, gold, amber, then a sky-blue halo
  vec4 c0=vec4(1.,.945,.80,1.), c1=vec4(1.,.85,.54,1.), c2=vec4(1.,.776,.36,.62), c3=vec4(1.,.84,.55,.25), c4=vec4(.55,.78,1.,.30), c5=vec4(.55,.78,1.,0.);
  if(f<.09) return mix(c0,c1,f/.09);
  if(f<.20) return mix(c1,c2,(f-.09)/.11);
  if(f<.36) return mix(c2,c3,(f-.20)/.16);
  if(f<.52) return mix(c3,c4,(f-.36)/.16);
  if(f<.68) return mix(c4,c5,(f-.52)/.16);
  return c5;
}
void main(){
  vec2 fc = gl_FragCoord.xy; fc.y = u_res.y - fc.y;            // top-left origin, like CSS
  vec2 sun = u_sun + vec2(0., u_set * u_res.y * .28);
  vec2 d = fc - sun; float f = length(d) / u_r;                 // 0 at centre, 1 at the edge of the light
  float ang = atan(d.y, d.x);
  float t = u_t;
  // breathing, and a slow living haze that warps the falloff
  float haze = fbm(d / u_r * 3. + vec2(t * .06, -t * .05));
  float ff = f * (u_k + (haze - .5) * .12);
  vec4 c = ramp(ff);
  // volumetric rays that lean toward the pointer
  vec2 tm = u_m - sun; float lean = atan(tm.y, tm.x);
  float toward = .5 + .5 * cos(ang - lean);
  float rays = pow(.5 + .5 * sin(ang * 11. + t * .1 + fbm(vec2(ang * 1.7, t * .08)) * 3.), 6.)
             + .7 * pow(.5 + .5 * sin(ang * 23. - t * .07 + 1.3), 9.);
  rays *= smoothstep(.06, .22, f) * smoothstep(1.05, .3, f) * (.45 + .55 * mix(.6, toward, u_mi));
  c.a += rays * .16; c.rgb = mix(c.rgb, vec3(1., .86, .58), clamp(rays * .5, 0., 1.) * step(.001, c.a) * (1. - smoothstep(.4, .7, f)));
  // the light gathers a little where you point
  float pm = exp(-length(fc - u_m) / (u_r * .35)) * u_mi * smoothstep(1.2, .2, f);
  c.rgb = mix(c.rgb, vec3(1., .9, .66), pm * .5); c.a += pm * .18;
  // setting: warmer, lower, dimmer
  c.rgb = mix(c.rgb, c.rgb * vec3(1., .86, .7), u_set * .6);
  c.a *= 1. - u_set * .5;
  // a few gold glints drifting in the light
  vec2 q = (fc + vec2(0., -t * 6.)) / 18.; vec2 g = floor(q); float s = h(g);
  float dot_ = smoothstep(.22, .0, length(fract(q) - .5));       // round glint, not a square cell
  float tw = step(.992, s) * dot_ * pow(.5 + .5 * sin(t * (1.2 + s * 2.) + s * 50.), 10.) * smoothstep(.9, .15, f);
  c.rgb = mix(c.rgb, vec3(1., .82, .45), tw); c.a += tw * .5;
  c.a = clamp(c.a, 0., 1.);
  gl_FragColor = vec4(c.rgb * c.a, c.a);
}`;

type Props = { className?: string; progress?: { get: () => number }; anchor?: (w: number, h: number) => [number, number, number] };

export default function SunShader({ className, progress, anchor }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const gl = c.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
    if (!gl) { c.dataset.fallback = "1"; return; }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { c.dataset.fallback = "1"; return; }
    gl.useProgram(prog);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const lp = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
    const U = (n: string) => gl.getUniformLocation(prog, n);
    const uRes = U("u_res"), uT = U("u_t"), uSun = U("u_sun"), uM = U("u_m"), uMi = U("u_mi"), uSet = U("u_set"), uR = U("u_r"), uK = U("u_k");
    c.dataset.ready = "1";

    let W = 0, H = 0, S = 1, sun: [number, number, number] = [0, 0, 100];
    const resize = () => {
      const r = c.getBoundingClientRect();
      W = r.width; H = r.height;
      S = Math.min(window.devicePixelRatio || 1, 1.5) * 0.6; // soft light: render small, let the browser upscale
      c.width = Math.max(1, Math.round(W * S)); c.height = Math.max(1, Math.round(H * S));
      gl.viewport(0, 0, c.width, c.height);
      sun = anchor ? anchor(W, H) : [W * 0.76, H * 0.4, Math.min(W, H) * 0.12];
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(c);

    // pointer, eased
    let mx = sun[0] - 200, my = sun[1] + 200, tx = mx, ty = my, mi = 0, mt = 0, last = 0;
    const onMove = (e: PointerEvent) => {
      const r = c.getBoundingClientRect();
      tx = e.clientX - r.left; ty = e.clientY - r.top; last = performance.now();
    };
    if (!reduce) window.addEventListener("pointermove", onMove, { passive: true });

    let visible = true, raf = 0;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(frame); }, { threshold: 0 });
    io.observe(c);
    const t0 = performance.now();
    function frame(now: number) {
      raf = 0;
      if (!visible) return;
      const t = reduce ? 8 : (now - t0) / 1000;
      mx += (tx - mx) * 0.06; my += (ty - my) * 0.06;
      mt += ((now - last < 1500 ? 1 : 0) - mt) * 0.04; mi = mt;
      const set = progress ? Math.min(1, Math.max(0, progress.get())) : 0;
      // the sun drifts a touch toward the pointer (parallax)
      const px = sun[0] + (mx - sun[0]) * 0.025 * mi, py = sun[1] + (my - sun[1]) * 0.02 * mi;
      gl!.clearColor(0, 0, 0, 0); gl!.clear(gl!.COLOR_BUFFER_BIT);
      gl!.uniform2f(uRes, c!.width, c!.height);
      gl!.uniform1f(uT, t);
      gl!.uniform2f(uSun, px * S, py * S);
      gl!.uniform2f(uM, mx * S, my * S);
      gl!.uniform1f(uMi, mi);
      gl!.uniform1f(uSet, set);
      gl!.uniform1f(uR, sun[2] * S);
      gl!.uniform1f(uK, 1 + 0.035 * Math.sin(t * 1.05));
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
      if (!reduce) raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      window.removeEventListener("pointermove", onMove);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [anchor, progress]);

  return <canvas ref={ref} aria-hidden className={className} />;
}
