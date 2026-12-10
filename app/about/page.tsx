import type { Metadata } from "next";
import { Manifesto, Story, TeamGrid, Values, Space } from "@/components/AboutContent";
import FinalCTA from "@/components/FinalCTA";

export const metadata: Metadata = {
  title: "Meet Our Dentists",
  description: "Meet the dentists, hygienists, and one very good dog behind Brightside Dental, a family dental clinic on South Lamar in Austin since 2011.",
};

export default function AboutPage() {
  return (
    <>
      <Manifesto />
      <Story />
      <TeamGrid />
      <Values />
      <Space />
      <FinalCTA />
    </>
  );
}
