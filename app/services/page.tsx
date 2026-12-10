import type { Metadata } from "next";
import { PageHero, FAQ } from "@/components/Shared";
import { ServiceSearch, ServicesIndex, PricingWorks } from "@/components/ServicesContent";
import FinalCTA from "@/components/FinalCTA";
import { FAQ_SERVICES } from "@/lib/data";

export const metadata: Metadata = {
  title: "Dental Services & Prices",
  description: "Every treatment Brightside Dental offers in South Austin, what it involves, and what it typically costs. Preventive, kids, cosmetic, Invisalign, restorative, and emergency care.",
};

export default function ServicesPage() {
  return (
    <>
      <PageHero glyph="tooth" eyebrow="Services & pricing" title={["Honest care,", { accent: "honest prices." }]} sub="Every service we offer, what it involves, and what it typically costs. No fine print.">
        <ServiceSearch />
      </PageHero>
      <ServicesIndex />
      <PricingWorks />
      <FAQ id="faq" title={["Questions,", { accent: "answered." }]} items={FAQ_SERVICES} />
      <FinalCTA />
    </>
  );
}
