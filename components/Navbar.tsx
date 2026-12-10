"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Menu, X, Phone } from "lucide-react";
import { Logo } from "./Logo";
import { Button } from "./Button";
import { CLINIC } from "@/lib/data";

const LINKS = [
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState<string | null>(null);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => { document.documentElement.style.overflow = open ? "hidden" : ""; }, [open]);

  const active = LINKS.find((l) => pathname.startsWith(l.href))?.href ?? null;
  const pill = hover ?? active;

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className={`transition-all duration-500 ${scrolled ? "glass !rounded-none !border-x-0 !border-t-0 !border-b-line/70 !shadow-[0_8px_30px_-20px_rgba(10,30,63,.25)]" : "border-b border-transparent"}`}>
        <nav aria-label="Main" className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between px-5 md:px-8">
          <Link href="/" aria-label="Brightside Dental home" className="rounded-xl"><Logo /></Link>
          <ul className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 lg:flex" onMouseLeave={() => setHover(null)}>
            {LINKS.map((l) => (
              <li key={l.href} className="relative">
                <Link href={l.href} onMouseEnter={() => setHover(l.href)} aria-current={active === l.href ? "page" : undefined}
                  className={`relative z-10 block rounded-full px-4 py-2 text-[15px] font-medium transition-colors ${active === l.href ? "text-brand" : "text-ink-2 hover:text-ink"}`}>
                  {pill === l.href && (
                    <motion.span layoutId="nav-pill" className="absolute inset-0 -z-10 rounded-full bg-sky-soft" transition={{ type: "spring", stiffness: 380, damping: 32 }} />
                  )}
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="hidden items-center gap-5 lg:flex">
            <a href={`tel:${CLINIC.tel}`} className="link-underline flex items-center gap-2 text-[15px] font-medium text-ink-2 hover:text-ink">
              <Phone className="h-4 w-4" aria-hidden /> {CLINIC.phone}
            </a>
            <Button href="/contact#book">Book appointment</Button>
          </div>
          <button onClick={() => setOpen((v) => !v)} className="grid h-11 w-11 place-items-center rounded-full border border-line bg-white/70 lg:hidden" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </nav>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div id="mobile-menu" className="fixed inset-0 top-[72px] z-40 flex flex-col bg-white px-6 pb-10 pt-8 lg:hidden"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            <ul className="flex flex-col gap-2">
              {[{ href: "/", label: "Home" }, ...LINKS].map((l, i) => (
                <motion.li key={l.href} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.06, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
                  <Link href={l.href} className={`font-display block py-2 text-[44px] font-medium ${pathname === l.href ? "text-brand" : "text-ink"}`}>{l.label}</Link>
                </motion.li>
              ))}
            </ul>
            <div className="mt-auto flex flex-col gap-3">
              <Button href="/contact#book" size="lg" className="w-full">Book appointment</Button>
              <Button href={`tel:${CLINIC.tel}`} variant="secondary" size="lg" className="w-full" icon={<Phone className="h-4 w-4" />}>{CLINIC.phone}</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
