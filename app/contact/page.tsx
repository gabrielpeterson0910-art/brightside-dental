import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero, FAQ } from "@/components/Shared";
import BookingForm from "@/components/BookingForm";
import { InfoCard, MapSection, EmergencyBand } from "@/components/ContactContent";
import { FAQ_CONTACT } from "@/lib/data";

export const metadata: Metadata = {
  title: "Book an Appointment",
  description: "Book a dental appointment at Brightside Dental in South Austin in about 60 seconds. Same-week openings, most insurance accepted, free parking.",
};

export default function ContactPage() {
  return (
    <>
      <PageHero glyph="pin" eyebrow="Contact & booking" title={["Book your", { accent: "visit." }]} sub="Four short steps, about 60 seconds. This is a concept site, so the form sends nothing." />
      <section id="book" className="relative -mt-16 scroll-mt-24 pb-8 md:-mt-24">
        <div className="mx-auto grid max-w-[1280px] gap-6 px-4 md:px-8 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-8">
            <Suspense fallback={<div className="h-[560px] rounded-[32px] border border-line bg-white" />}>
              <BookingForm />
            </Suspense>
          </div>
          <div className="lg:col-span-4"><InfoCard /></div>
        </div>
      </section>
      <MapSection />
      <EmergencyBand />
      <FAQ id="contact-faq" title={["Before you", { accent: "come in." }]} items={FAQ_CONTACT} />
    </>
  );
}
