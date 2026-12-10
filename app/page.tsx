import HeroHome from "@/components/HeroHome";
import { TrustBar, NoSurprises, ServicesBento, FirstVisit, TeamPreview, Testimonials, Insurance } from "@/components/HomeSections";
import FinalCTA from "@/components/FinalCTA";

export default function Home() {
  return (
    <>
      <HeroHome />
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
