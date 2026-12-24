import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Instrument_Serif, Manrope } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MobileCTA from "@/components/MobileCTA";
import SmoothScroll from "@/components/SmoothScroll";
import { CLINIC } from "@/lib/data";

const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", display: "swap" });
const instrument = Instrument_Serif({ subsets: ["latin"], variable: "--font-instrument", weight: "400", style: ["italic", "normal"], display: "swap" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://brightside-dental-tau.vercel.app"),
  title: { default: "Brightside Dental | Family Dentist in South Austin, TX", template: "%s | Brightside Dental Austin" },
  description: "Same-week appointments, upfront pricing, and gentle family dentistry in South Austin. Book online in 60 seconds.",
  openGraph: { type: "website", siteName: "Brightside Dental", locale: "en_US", images: [{ url: "/og.png", width: 1200, height: 630, alt: "Brightside Dental: a treatment room with a painted sky on the ceiling" }] },
  twitter: { card: "summary_large_image", images: ["/og.png"] },
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = { themeColor: "#ffffff" };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Dentist",
  name: CLINIC.name,
  telephone: CLINIC.phone,
  address: { "@type": "PostalAddress", streetAddress: "2104 S Lamar Blvd", addressLocality: "Austin", addressRegion: "TX", postalCode: "78704", addressCountry: "US" },
  openingHours: ["Mo-Th 07:00-18:00", "Fr 07:00-14:00"],
  priceRange: "$$",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${bricolage.variable} ${instrument.variable} ${manrope.variable}`}>
      <head><script dangerouslySetInnerHTML={{ __html: "try{if(location.pathname==='/'&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.setAttribute('data-night','')}catch(e){}" }} /></head>
      <body className="antialiased">
        <a href="#main" className="skip-link">Skip to content</a>
        <SmoothScroll />
        <Navbar />
        <main id="main">{children}</main>
        <Footer />
        <MobileCTA />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
