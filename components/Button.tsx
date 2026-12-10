"use client";
import Link from "next/link";
import { useRef, type ReactNode, type MouseEvent } from "react";
import { ArrowRight } from "lucide-react";
import clsx from "clsx";

type Props = { href: string; children: ReactNode; variant?: "primary" | "secondary" | "dark" | "light"; size?: "md" | "lg"; arrow?: boolean; className?: string; magnetic?: boolean; icon?: ReactNode; ariaLabel?: string };

export function Button({ href, children, variant = "primary", size = "md", arrow = false, className, magnetic = true, icon, ariaLabel }: Props) {
  const ref = useRef<HTMLAnchorElement>(null);
  const onMove = (e: MouseEvent) => {
    if (!magnetic || !ref.current || window.matchMedia("(pointer: coarse)").matches) return;
    const r = ref.current.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width - 0.5) * 12;
    const y = ((e.clientY - r.top) / r.height - 0.5) * 10;
    ref.current.style.transform = `translate(${x}px, ${y}px)`;
  };
  const onLeave = () => { if (ref.current) ref.current.style.transform = ""; };
  const base = "group relative inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-[transform,box-shadow,background-color,border-color,color] duration-300 ease-[cubic-bezier(.16,1,.3,1)] active:scale-[.98] overflow-hidden";
  const sizes = size === "lg" ? "h-14 px-7 text-[16px]" : "h-12 px-6 text-[15px]";
  const variants = {
    primary: "bg-brand text-white shadow-[0_8px_20px_-8px_rgba(29,78,216,.6)] hover:shadow-lift",
    secondary: "bg-white text-ink border border-line hover:border-brand-2 hover:bg-sky-soft",
    dark: "bg-ink text-white hover:bg-[#13305f]",
    light: "bg-white text-ink hover:bg-sky-soft",
  }[variant];
  const isExternal = href.startsWith("tel:") || href.startsWith("mailto:") || href.startsWith("http");
  const content = (
    <>
      {variant === "primary" && (
        <span aria-hidden className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" style={{ background: "linear-gradient(135deg,#1D4ED8 0%,#2F6BFF 55%,#6FB4FF 100%)" }} />
      )}
      {icon && <span className="relative">{icon}</span>}
      <span className="relative">{children}</span>
      {arrow && <ArrowRight aria-hidden className="relative h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />}
    </>
  );
  const cls = clsx(base, sizes, variants, className);
  return isExternal ? (
    <a ref={ref} href={href} className={cls} onMouseMove={onMove} onMouseLeave={onLeave} aria-label={ariaLabel}>{content}</a>
  ) : (
    <Link ref={ref} href={href} className={cls} onMouseMove={onMove} onMouseLeave={onLeave} aria-label={ariaLabel}>{content}</Link>
  );
}
