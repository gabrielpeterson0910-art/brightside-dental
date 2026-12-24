import type { Metadata } from "next";
import { PageHero } from "@/components/Shared";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What this demo site does with your data: the booking form sends nothing and saves nothing.",
};

const ITEMS = [
  { h: "The booking form", p: "It runs in your browser only. What you type is not sent, saved or shared, and it disappears when you leave the page." },
  { h: "The map", p: "The contact page shows a Google map. When you open that page, your browser loads it from Google, which handles that visit under its own privacy policy." },
  { h: "Everything else", p: "Images and fonts come from this same address. There are no ads, no analytics and no tracking cookies." },
  { h: "Hosting", p: "The site runs on Vercel, which handles technical data such as IP addresses to deliver the pages and keep them safe." },
  { h: "Who made it", p: "Brightside is a fictional clinic. The site is a concept project by Gabriel Santana. For a real toothache, please call a real dentist." },
];

export default function PrivacyPage() {
  return (
    <>
      <PageHero eyebrow="Privacy" title={["Privacy, in", { accent: "plain words." }]} sub="This is a demo. Your data goes nowhere." />
      <section className="pb-24 md:pb-32">
        <dl className="mx-auto max-w-[1280px] px-5 md:px-8">
          {ITEMS.map((i) => (
            <div key={i.h} className="grid gap-2 border-t border-line py-7 md:grid-cols-12 md:gap-8">
              <dt className="font-display text-[22px] font-medium tracking-[-0.015em] text-ink md:col-span-4">{i.h}</dt>
              <dd className="max-w-2xl text-[17px] leading-relaxed text-ink-2 md:col-span-8">{i.p}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
