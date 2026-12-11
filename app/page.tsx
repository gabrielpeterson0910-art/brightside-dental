import HeroScene from "@/components/HeroScene";
import NextOpenings from "@/components/NextOpenings";
import { TrustBar, NoSurprises, ServicesBento, FirstVisit, TeamPreview, Testimonials, Insurance } from "@/components/HomeSections";
import FinalCTA from "@/components/FinalCTA";

export default function Home() {
  return (
    <>
      <HeroScene />
      <NextOpenings />
      <TrustBar />
      <NoSurprises />
      <ServicesBento />
      <FirstVisit />
      <TeamPreview />
      <Testimonials />
      <Insurance />
      <FinalCTA />
    </>
  );
}
