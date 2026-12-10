"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence, LayoutGroup } from "motion/react";
import { Search, ArrowRight, Clock, ShieldCheck, X, Check, Stethoscope, Baby, Sparkles, Smile, Wrench, Siren } from "lucide-react";
import { SERVICES, type ServiceItem } from "@/lib/data";
import { Reveal, ClipReveal, EASE, WordReveal, Counter } from "./motion";
import { Button } from "./Button";
import { scrollToEl } from "@/lib/scroll";

const ICONS: Record<string, React.ReactNode> = {
  preventive: <Stethoscope className="h-6 w-6" />, kids: <Baby className="h-6 w-6" />, cosmetic: <Sparkles className="h-6 w-6" />,
  invisalign: <Smile className="h-6 w-6" />, restorative: <Wrench className="h-6 w-6" />, emergency: <Siren className="h-6 w-6" />,
};

export function ServiceSearch() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const results = useMemo(() => {
    if (!q.trim()) return [];
    const t = q.toLowerCase();
    return SERVICES.flatMap((c) => c.items.filter((i) => (i.name + " " + i.desc + " " + c.name).toLowerCase().includes(t)).map((i) => ({ ...i, cat: c })));
  }, [q]);
  const go = (id: string) => {
    const el = document.getElementById(id);
    if (el) scrollToEl(el, -120);
    setOpen(false);
  };
  return (
    <div className="relative mt-10 max-w-xl">
      <label htmlFor="svc-search" className="sr-only">Search a treatment</label>
      <div className="glass flex h-14 items-center gap-3 rounded-full px-5">
        <Search className="h-5 w-5 text-ink-2" aria-hidden />
        <input id="svc-search" value={q} onChange={(e) => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)}
          placeholder="Search a treatment, e.g. “whitening”" className="h-full flex-1 bg-transparent text-[16px] text-ink outline-none placeholder:text-ink-2/70" autoComplete="off" />
      </div>
      <AnimatePresence>
        {open && q && (
          <motion.ul initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.2 }}
            className="absolute inset-x-0 top-16 z-20 overflow-hidden rounded-[20px] border border-line bg-white p-2 shadow-lift" role="listbox">
            {results.length === 0 && <li className="px-4 py-3 text-[15px] text-ink-2">No match. Try “cleaning” or “crown”.</li>}
            {results.slice(0, 6).map((r) => (
              <li key={r.cat.id + r.name}>
                <button type="button" onMouseDown={() => go(r.cat.id)} className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-left hover:bg-sky-bg">
                  <span><span className="block text-[15px] font-semibold text-ink">{r.name}</span><span className="text-[13px] text-ink-2">{r.cat.name}</span></span>
                  <span className="text-[14px] font-semibold text-brand">{r.price}</span>
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

function Drawer({ item, cat, onClose }: { item: ServiceItem | null; cat: string; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!item) return;
    closeRef.current?.focus();
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    window.__lenis?.stop();
    return () => { window.removeEventListener("keydown", k); window.__lenis?.start(); };
  }, [item, onClose]);
  return (
    <AnimatePresence>
      {item && (
        <motion.div className="fixed inset-0 z-[70]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-ink/30 backdrop-blur-sm" onClick={onClose} />
          <motion.aside role="dialog" aria-modal="true" aria-labelledby="drawer-title"
            className="absolute inset-y-0 right-0 flex w-full max-w-[480px] flex-col overflow-y-auto bg-white p-7 shadow-2xl md:p-10"
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ duration: 0.5, ease: EASE }}>
            <div className="flex items-center justify-between">
              <span className="eyebrow">{cat}</span>
              <button ref={closeRef} onClick={onClose} aria-label="Close" className="grid h-10 w-10 place-items-center rounded-full border border-line hover:bg-sky-bg"><X className="h-5 w-5" /></button>
            </div>
            <h2 id="drawer-title" className="font-display mt-8 text-[40px] font-medium leading-[1.05] tracking-[-0.03em]">{item.name}</h2>
            <p className="mt-3 text-[17px] leading-relaxed text-ink-2">{item.desc}</p>
            <div className="mt-8 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-sky-bg p-4"><p className="text-[13px] text-ink-2">Typical price</p><p className="font-display mt-1 text-[24px] font-medium text-brand">{item.price}</p></div>
              <div className="rounded-2xl bg-sky-bg p-4"><p className="text-[13px] text-ink-2">Time in chair</p><p className="font-display mt-1 text-[24px] font-medium">{item.time}</p></div>
            </div>
            {item.covered && <p className="mt-4 flex items-center gap-2 text-[14px] font-medium text-ok"><ShieldCheck className="h-4 w-4" /> Usually covered by insurance</p>}
            <h3 className="mt-10 text-[13px] font-semibold uppercase tracking-[0.12em] text-ink-2">What’s included</h3>
            <ul className="mt-4 space-y-3">
              {item.includes.map((x, i) => (
                <motion.li key={x} className="flex gap-3 text-[16px] text-ink" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.06, duration: 0.5, ease: EASE }}>
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-sky-soft text-brand"><Check className="h-3 w-3" /></span>{x}
                </motion.li>
              ))}
            </ul>
            <div className="mt-auto pt-10">
              <Button href={`/contact?service=${encodeURIComponent(item.name)}#book`} size="lg" className="w-full" arrow>Book this</Button>
              <p className="mt-3 text-center text-[13px] text-ink-2">Final price confirmed after your exam. No surprises.</p>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ServicesIndex() {
  const [active, setActive] = useState(SERVICES[0].id);
  const [drawer, setDrawer] = useState<{ item: ServiceItem; cat: string } | null>(null);
  const mobileNav = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const on = () => {
      let cur = SERVICES[0].id;
      for (const s of SERVICES) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) cur = s.id;
      }
      setActive(cur);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    const btn = mobileNav.current?.querySelector<HTMLElement>(`[data-id="${active}"]`);
    if (btn && mobileNav.current) mobileNav.current.scrollTo({ left: btn.offsetLeft - 20, behavior: "smooth" });
  }, [active]);

  const go = (id: string) => {
    const el = document.getElementById(id);
    if (el) scrollToEl(el, -130);
  };

  return (
    <section className="relative pb-20 md:pb-28">
      {/* Mobile sticky category bar */}
      <div className="sticky top-[72px] z-30 border-b border-line bg-white/85 backdrop-blur lg:hidden">
        <div ref={mobileNav} className="flex gap-2 overflow-x-auto px-5 py-3 [scrollbar-width:none]">
          <LayoutGroup id="mnav">
            {SERVICES.map((s) => (
              <button key={s.id} data-id={s.id} onClick={() => go(s.id)} className={`relative shrink-0 rounded-full px-4 py-2 text-[14px] font-semibold ${active === s.id ? "text-white" : "text-ink-2"}`}>
                {active === s.id && <motion.span layoutId="mpill" className="absolute inset-0 -z-10 rounded-full bg-brand" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
                <span className="relative">{s.name}</span>
              </button>
            ))}
          </LayoutGroup>
        </div>
      </div>

      <div className="mx-auto grid max-w-[1280px] gap-10 px-5 pt-10 md:px-8 lg:grid-cols-12 lg:pt-4">
        <nav aria-label="Service categories" className="hidden lg:col-span-3 lg:block">
          <ul className="sticky top-28 space-y-1">
            <LayoutGroup id="dnav">
              {SERVICES.map((s) => (
                <li key={s.id}>
                  <button onClick={() => go(s.id)} aria-current={active === s.id ? "true" : undefined}
                    className={`relative flex w-full items-center gap-3 rounded-full px-4 py-2.5 text-left text-[15px] font-semibold transition-colors ${active === s.id ? "text-brand" : "text-ink-2 hover:text-ink"}`}>
                    {active === s.id && <motion.span layoutId="dpill" className="absolute inset-0 -z-10 rounded-full bg-sky-soft" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
                    <span className="relative">{s.name}</span>
                    <span className="relative ml-auto text-[12px] font-medium text-ink-2/60">{s.items.length}</span>
                  </button>
                </li>
              ))}
            </LayoutGroup>
            <li className="pt-6"><Button href="/contact#book" className="w-full">Book a visit</Button></li>
          </ul>
        </nav>

        <div className="space-y-20 lg:col-span-9 lg:space-y-28">
          {SERVICES.map((cat) => (
            <div key={cat.id} id={cat.id} className="scroll-mt-32">
              <ClipReveal className={`relative overflow-hidden rounded-[28px] p-7 md:p-10 ${cat.id === "emergency" ? "on-dark bg-navy text-white" : "bg-sky-bg"}`}>
                <div aria-hidden className="absolute -right-20 -top-20 h-64 w-64 rounded-full" style={{ background: cat.id === "emergency" ? "radial-gradient(circle,#2F6BFF55,transparent 65%)" : "radial-gradient(circle,#FFE3A399,transparent 65%)" }} />
                <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                  <div>
                    <span className={`grid h-12 w-12 place-items-center rounded-2xl ${cat.id === "emergency" ? "bg-white/10 text-sky" : "bg-white text-brand"}`}>{ICONS[cat.id]}</span>
                    <h2 className="font-display mt-6 text-[40px] font-medium leading-none tracking-[-0.03em] md:text-[56px]">{cat.name}</h2>
                  </div>
                  <p className={`max-w-md text-[16.5px] leading-relaxed ${cat.id === "emergency" ? "text-white/70" : "text-ink-2"}`}>{cat.blurb}</p>
                </div>
              </ClipReveal>
              <ul className="mt-2">
                {cat.items.map((it, i) => (
                  <Reveal as="li" key={it.name} delay={i * 0.04} y={12}>
                    <button type="button" onClick={() => setDrawer({ item: it, cat: cat.name })}
                      className="group grid w-full grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 border-b border-line px-2 py-6 text-left transition-colors duration-300 hover:bg-sky-bg md:grid-cols-[1.4fr_.6fr_.6fr_auto] md:rounded-2xl md:border-transparent md:px-5 md:hover:border-transparent">
                      <span>
                        <span className="font-display block text-[21px] font-medium tracking-[-0.015em] text-ink md:text-[23px]">{it.name}</span>
                        <span className="mt-1 block text-[15px] text-ink-2">{it.desc}</span>
                        {it.covered && <span className="mt-2 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-ok md:hidden"><ShieldCheck className="h-3.5 w-3.5" /> Usually covered</span>}
                      </span>
                      <span className="hidden items-center gap-2 text-[14px] text-ink-2 md:flex"><Clock className="h-4 w-4" aria-hidden />{it.time}</span>
                      <span className="text-right text-[15px] font-semibold text-ink transition-colors group-hover:text-brand md:text-left">
                        {it.price}
                        {it.covered && <span className="mt-1 hidden items-center gap-1.5 text-[12.5px] font-semibold text-ok md:flex"><ShieldCheck className="h-3.5 w-3.5" /> Usually covered</span>}
                      </span>
                      <span className="hidden h-9 w-9 place-items-center rounded-full bg-white text-brand opacity-0 shadow-soft transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 md:grid md:-translate-x-2"><ArrowRight className="h-4 w-4" aria-hidden /></span>
                    </button>
                  </Reveal>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <Drawer item={drawer?.item ?? null} cat={drawer?.cat ?? ""} onClose={() => setDrawer(null)} />
    </section>
  );
}

export function PricingWorks() {
  const steps = [
    { n: "1", t: "We examine & explain", d: "A full exam and X-rays, shown to you on screen." },
    { n: "2", t: "You get an itemized estimate", d: "Every line, what insurance pays, and what you pay." },
    { n: "3", t: "You decide. No pressure.", d: "Take it home, ask questions, or book right away." },
  ];
  return (
    <section id="pricing" className="bg-sky-bg py-20 md:py-28">
      <div className="mx-auto grid max-w-[1280px] gap-12 px-5 md:px-8 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7">
          <Reveal><span className="eyebrow !bg-white">Price transparency</span></Reveal>
          <WordReveal parts={["How our pricing", { accent: "works." }]} className="font-display mt-5 text-[40px] font-medium leading-[1.04] tracking-[-0.03em] md:text-[56px]" />
          <ol className="relative mt-10 space-y-6">
            <svg aria-hidden className="absolute left-[19px] top-6 h-[calc(100%-48px)] w-[2px]" preserveAspectRatio="none" viewBox="0 0 2 100">
              <motion.line x1="1" y1="0" x2="1" y2="100" stroke="#2F6BFF" strokeWidth="2" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true, amount: 0.6 }} transition={{ duration: 1.4, ease: [0.65, 0, 0.35, 1] }} />
            </svg>
            {steps.map((s, i) => (
              <Reveal as="li" key={s.n} delay={0.15 + i * 0.2} className="relative flex gap-5">
                <span className="relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand font-semibold text-white shadow-[0_0_0_6px_#F3F8FF]">{s.n}</span>
                <div>
                  <p className="font-display text-[22px] font-medium tracking-[-0.015em]">{s.t}</p>
                  <p className="mt-1 text-[16px] text-ink-2">{s.d}</p>
                </div>
              </Reveal>
            ))}
          </ol>
          <Reveal delay={0.5}><p className="mt-8 max-w-lg text-[14px] text-ink-2">Prices shown are typical starting points before insurance. Your exact estimate comes after an exam.</p></Reveal>
        </div>
        <Reveal delay={0.2} className="lg:col-span-5">
          <div className="rounded-[28px] border border-line bg-white p-6 shadow-lift md:p-8">
            <div className="flex items-center justify-between">
              <p className="font-display text-[20px] font-medium">Estimate #2041</p>
              <span className="rounded-full bg-[#E7F7EC] px-3 py-1 text-[12px] font-semibold text-ok">Approved by insurer</span>
            </div>
            <p className="mt-1 text-[13px] text-ink-2">Patient: Elena R. · Delta Dental PPO</p>
            <ul className="mt-6 divide-y divide-line text-[15px]">
              {[["Comprehensive exam", "$95", "−$95"], ["Same-day ceramic crown #14", "$1,180", "−$708"], ["Core buildup", "$245", "−$147"]].map(([a, b, c]) => (
                <li key={a} className="grid grid-cols-[1fr_auto_auto] gap-4 py-3.5"><span className="text-ink">{a}</span><span className="tabular-nums text-ink-2">{b}</span><span className="w-16 text-right tabular-nums text-ok">{c}</span></li>
              ))}
            </ul>
            <div className="mt-4 flex items-end justify-between rounded-2xl bg-sky-bg p-5">
              <div><p className="text-[13px] text-ink-2">Your total</p><p className="text-[13px] text-ink-2">or 6 × $95 interest-free</p></div>
              <p className="font-display text-[44px] font-medium leading-none text-brand"><Counter to={570} prefix="$" /></p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
