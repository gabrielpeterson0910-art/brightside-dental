import Link from "next/link";
import { Logo } from "./Logo";
import { CLINIC, HOURS } from "@/lib/data";

const COLS = [
  { title: "Services", links: [["Preventive care", "/services#preventive"], ["Kids’ dentistry", "/services#kids"], ["Cosmetic", "/services#cosmetic"], ["Invisalign", "/services#invisalign"], ["Emergency", "/services#emergency"]] },
  { title: "Clinic", links: [["About us", "/about"], ["Our team", "/about#team"], ["Pricing", "/services#pricing"], ["Book a visit", "/contact#book"], ["Privacy", "/privacy"]] },
];

export default function Footer() {
  return (
    <footer className="on-dark relative overflow-hidden bg-navy text-white">
      <div className="mx-auto max-w-[1280px] px-5 pb-10 pt-20 md:px-8 md:pt-24">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <Logo dark />
            <p className="mt-5 max-w-xs text-[15px] leading-relaxed text-white/60">Family dentistry in South Austin since 2011. Same-week appointments, upfront pricing, gentle care.</p>
          </div>
          <div className="md:col-span-3">
            <h2 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-white/60">Visit</h2>
            <address className="mt-4 not-italic text-[15px] leading-relaxed text-white/80">{CLINIC.addressShort}<br />{CLINIC.city}</address>
            <ul className="mt-4 space-y-1 text-[14px] text-white/60">
              {[1, 5, 6].map((i) => <li key={i}>{i === 1 ? "Mon – Thu" : HOURS[i].short}: {HOURS[i].label}</li>)}
            </ul>
          </div>
          {COLS.map((c) => (
            <div key={c.title} className="md:col-span-2">
              <h2 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-white/60">{c.title}</h2>
              <ul className="mt-4 space-y-2.5">
                {c.links.map(([l, h]) => <li key={h}><Link href={h} className="link-underline text-[15px] text-white/80 hover:text-white">{l}</Link></li>)}
              </ul>
            </div>
          ))}
          <div className="md:col-span-1" />
        </div>
        <div className="mt-16 flex flex-col gap-3 border-t border-white/10 pt-6 text-[13px] text-white/60 md:flex-row md:items-center md:justify-between">
          <p>© Brightside Dental. A concept project by Gabriel Santana. Fictional clinic, names, and prices; the reviews are sample spaces.</p>
          <p><a href={`tel:${CLINIC.tel}`} className="hover:text-white">{CLINIC.phone}</a> · <a href={`mailto:${CLINIC.email}`} className="hover:text-white">{CLINIC.email}</a></p>
        </div>
      </div>
      <div aria-hidden className="overflow-hidden pb-[3vw] pt-[1vw]"><div className="font-display pointer-events-none select-none whitespace-nowrap text-center text-[19vw] font-semibold leading-none text-white/[0.05]">Brightside</div></div>
    </footer>
  );
}
