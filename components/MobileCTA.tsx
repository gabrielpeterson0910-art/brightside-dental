"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { Phone, CalendarDays } from "lucide-react";
import Link from "next/link";
import { CLINIC } from "@/lib/data";

export default function MobileCTA() {
  const pathname = usePathname();
  // On the home page the bar is there from the first screen: the opening is a film, and this is its only button.
  const home = pathname === "/";
  const [show, setShow] = useState(home);
  useEffect(() => {
    const check = () => {
      const past = home || window.scrollY > window.innerHeight * 0.6;
      const footer = document.querySelector("footer");
      const book = document.getElementById("book");
      const vh = window.innerHeight;
      const footerVisible = footer ? footer.getBoundingClientRect().top < vh : false;
      let bookVisible = false;
      if (book) { const r = book.getBoundingClientRect(); bookVisible = r.top < vh && r.bottom > 0; }
      setShow(past && !footerVisible && !bookVisible);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => { window.removeEventListener("scroll", check); window.removeEventListener("resize", check); };
  }, [pathname, home]);

  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.div className="mobile-cta fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(12px,env(safe-area-inset-bottom))] pt-2 lg:hidden"
          initial={{ y: 100 }} animate={{ y: 0 }} exit={{ y: 100 }} transition={{ type: "spring", stiffness: 300, damping: 30 }}>
          <div className="glass flex items-center gap-2 rounded-[22px] p-2">
            <Link href="/contact#book" className="flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-brand text-[15px] font-semibold text-white active:scale-[.98]">
              <CalendarDays className="h-4 w-4" aria-hidden /> Book appointment
            </Link>
            <a href={`tel:${CLINIC.tel}`} aria-label={`Call ${CLINIC.phone}`} className="flex h-12 items-center justify-center gap-2 rounded-2xl border border-line bg-white px-4 text-[15px] font-semibold text-ink active:scale-[.96]">
              <Phone className="h-4 w-4" aria-hidden /> Call
            </a>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
