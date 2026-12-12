import HeroCine from "@/components/HeroCine";
import NextOpenings from "@/components/NextOpenings";
import { Statement, ServicesTray, FirstVisitCine } from "@/components/HomeCine";
import { TrustBar, NoSurprises, TeamPreview, Testimonials, Insurance } from "@/components/HomeSections";
import FinalCTA from "@/components/FinalCTA";

export default function Home() {
  return (
    <>
      <HeroCine />
      <NextOpenings />
      <Statement />
      <TrustBar />
      <NoSurprises />
      <ServicesTray />
      <FirstVisitCine />
      <TeamPreview />
      <Testimonials />
      <Insurance />
      <FinalCTA />
    </>
  );
}
