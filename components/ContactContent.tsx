"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Phone, Mail, MapPin, Car, Copy, Check, Navigation, Clock } from "lucide-react";
import { CLINIC, HOURS } from "@/lib/data";
import { isClosed } from "@/lib/schedule";
import { Reveal, EASE } from "./motion";

function useOpenNow() {
  const [state, setState] = useState<{ today: number; open: boolean } | null>(null);
  useEffect(() => {
    // Clinic time = America/Chicago
    const now = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Chicago" }));
    const d = now.getDay(); const h = HOURS[d];
    let open = false;
    if (h.open && h.close && !isClosed(now)) {
      const mins = now.getHours() * 60 + now.getMinutes();
      const [oh, om] = h.open.split(":").map(Number); const [ch, cm] = h.close.split(":").map(Number);
      open = mins >= oh * 60 + om && mins < ch * 60 + cm;
    }
    setState({ today: d, open });
  }, []);
  return state;
}

export function InfoCard() {
  const s = useOpenNow();
  const order = [1, 2, 3, 4, 5, 6, 0];
  return (
    <div className="space-y-4 lg:sticky lg:top-28">
      <Reveal delay={0.1}>
        <div className="rounded-[28px] border border-line bg-white p-6 md:p-7">
          <div className="flex items-center justify-between">
            <p className="font-display text-[22px] font-medium tracking-[-0.02em]">Hours</p>
            {s && (
              <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-[12.5px] font-semibold ${s.open ? "bg-[#E7F7EC] text-ok" : "bg-sky-bg text-ink-2"}`}>
                {s.open ? <span className="pulse-dot" aria-hidden /> : <Clock className="h-3.5 w-3.5" aria-hidden />}{s.open ? "Open now" : "Closed now"}
              </span>
            )}
          </div>
          <ul className="mt-5 space-y-1 text-[15px]">
            {order.map((i) => (
              <li key={i} className={`flex justify-between rounded-xl px-3 py-2 ${s?.today === i ? "bg-sky-soft font-semibold text-ink" : "text-ink-2"}`}>
                <span>{HOURS[i].day}</span><span>{HOURS[i].label}</span>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
      <Reveal delay={0.18}>
        <div className="space-y-1 rounded-[28px] border border-line bg-white p-3">
          {[
            { icon: <Phone className="h-4 w-4" />, label: CLINIC.phone, sub: "Call or text", href: `tel:${CLINIC.tel}` },
            { icon: <Mail className="h-4 w-4" />, label: CLINIC.email, sub: "Sample address", href: `mailto:${CLINIC.email}` },
            { icon: <MapPin className="h-4 w-4" />, label: CLINIC.addressShort, sub: CLINIC.city, href: "#map" },
            { icon: <Car className="h-4 w-4" />, label: "Free parking", sub: "Lot behind the building, enter on Oltorf", href: undefined },
          ].map((r) => {
            const inner = (
              <>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sky-soft text-brand">{r.icon}</span>
                <span className="min-w-0"><span className="block truncate text-[15px] font-semibold text-ink">{r.label}</span><span className="block text-[13.5px] text-ink-2">{r.sub}</span></span>
              </>
            );
            return r.href ? (
              <a key={r.label} href={r.href} className="flex items-center gap-3 rounded-2xl p-3 transition-colors hover:bg-sky-bg">{inner}</a>
            ) : <div key={r.label} className="flex items-center gap-3 p-3">{inner}</div>;
          })}
        </div>
      </Reveal>
    </div>
  );
}

export function MapSection() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(CLINIC.address); } catch {}
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };
  return (
    <section id="map" className="scroll-mt-24 px-3 py-16 md:px-6 md:py-24">
      <motion.div className="relative mx-auto h-[520px] max-w-[1360px] overflow-hidden rounded-[32px] border border-line bg-sky-soft md:h-[600px]"
        initial={{ clipPath: "inset(8% 8% 8% 8% round 32px)" }} whileInView={{ clipPath: "inset(0% 0% 0% 0% round 32px)" }} viewport={{ once: true, amount: 0.05 }} transition={{ duration: 1.1, ease: EASE }}>
        <svg aria-hidden className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" viewBox="0 0 1200 600">
          <rect width="1200" height="600" fill="#EAF2FC" />
          <path d="M0 470 C 260 430, 420 520, 640 470 S 1000 380, 1200 430 L1200 600 L0 600Z" fill="#CFE3FA" />
          <path d="M-20 500 C 260 460, 420 550, 640 500 S 1000 410, 1220 460" fill="none" stroke="#B9D6F6" strokeWidth="18" />
          <g stroke="#FFFFFF" strokeWidth="10" fill="none">
            <path d="M0 120 L1200 160" /><path d="M0 300 L1200 280" /><path d="M140 0 L220 600" /><path d="M420 0 L440 600" /><path d="M760 0 L700 600" /><path d="M1000 0 L1060 600" />
          </g>
          <g stroke="#FFFFFF" strokeWidth="4" fill="none" opacity=".9">
            <path d="M0 210 L1200 220" /><path d="M0 390 L1200 370" /><path d="M300 0 L330 600" /><path d="M580 0 L570 600" /><path d="M880 0 L880 600" />
          </g>
          <path d="M600 40 L585 600" stroke="#FFD27A" strokeWidth="14" />
          <rect x="880" y="60" width="150" height="90" rx="12" fill="#D7EBD9" /><rect x="180" y="330" width="110" height="60" rx="10" fill="#D7EBD9" />
          <circle cx="592" cy="262" r="46" fill="#2F6BFF" opacity=".15" /><circle cx="592" cy="262" r="12" fill="#1D4ED8" stroke="#fff" strokeWidth="4" />
        </svg>
        <iframe title="Map showing Brightside Dental at 2104 S Lamar Blvd, Austin, Texas" loading="lazy" referrerPolicy="no-referrer-when-downgrade"
          src={`https://maps.google.com/maps?q=${encodeURIComponent(CLINIC.mapQuery)}&z=15&output=embed`}
          className="absolute inset-0 h-full w-full [filter:saturate(.75)_contrast(1.02)]" />
        <div className="glass absolute bottom-4 left-4 right-4 rounded-[24px] p-5 sm:right-auto sm:w-[360px] md:bottom-8 md:left-8 md:p-6">
          <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-brand">Find us</p>
          <p className="font-display mt-2 text-[24px] font-medium leading-tight tracking-[-0.02em]">{CLINIC.addressShort}<br />{CLINIC.city}</p>
          <p className="mt-2 text-[14px] text-ink-2">12 minutes from Downtown · Free parking</p>
          <div className="mt-5 flex gap-2">
            <a href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(CLINIC.mapQuery)}`} target="_blank" rel="noopener noreferrer"
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-brand text-[14.5px] font-semibold text-white"><Navigation className="h-4 w-4" aria-hidden /> Get directions</a>
            <button type="button" onClick={copy} className="flex h-11 items-center gap-2 rounded-full border border-line bg-white px-4 text-[14.5px] font-semibold text-ink hover:bg-sky-bg" aria-label="Copy address">
              {copied ? <Check className="h-4 w-4 text-ok" /> : <Copy className="h-4 w-4" />} Copy
            </button>
          </div>
        </div>
        <AnimatePresence>
          {copied && (
            <motion.div role="status" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              className="absolute left-1/2 top-5 -translate-x-1/2 rounded-full bg-ink px-4 py-2 text-[14px] font-medium text-white shadow-lift">Address copied</motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}

export function EmergencyBand() {
  return (
    <section className="px-3 md:px-6">
      <Reveal>
        <div className="on-dark mx-auto flex max-w-[1360px] flex-col items-start justify-between gap-6 rounded-[32px] bg-navy px-7 py-10 text-white md:flex-row md:items-center md:px-12 md:py-12">
          <div className="flex items-center gap-5">
            <span className="relative grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white/10">
              <span className="absolute inset-0 rounded-2xl border border-sky/60" style={{ animation: "ring 2s ease-out infinite" }} />
              <Phone className="h-6 w-6 text-sky" aria-hidden />
            </span>
            <div>
              <p className="font-display text-[26px] font-medium leading-tight tracking-[-0.02em] md:text-[32px]">Dental emergency?</p>
              <p className="mt-1 text-[16px] text-white/70">We hold same-day slots every morning. Call and we’ll get you in.</p>
            </div>
          </div>
          <a href={`tel:${CLINIC.tel}`} className="flex h-14 shrink-0 items-center gap-2 rounded-full bg-white px-7 text-[16px] font-semibold text-ink transition-colors hover:bg-sky-soft"><Phone className="h-4 w-4" aria-hidden /> Call {CLINIC.phone}</a>
        </div>
      </Reveal>
    </section>
  );
}
