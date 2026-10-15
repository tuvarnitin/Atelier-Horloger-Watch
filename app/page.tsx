import { Experience } from "@/components/Experience";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { AnatomySection } from "@/components/sections/AnatomySection";
import { CollectionSection } from "@/components/sections/CollectionSection";
import { CraftsmanshipSection } from "@/components/sections/CraftsmanshipSection";
import { FinalRevealSection } from "@/components/sections/FinalRevealSection";
import { Hero } from "@/components/sections/Hero";
import { MovementSection } from "@/components/sections/MovementSection";
import { SpecificationsSection } from "@/components/sections/SpecificationsSection";
import { ScrollProgress } from "@/components/ui/ScrollProgress";

export default function Page() {
  return (
    <>
      <Navbar />
      <ScrollProgress />
      <main id="main">
        <Hero />
        <AnatomySection />
        <MovementSection />
        <CraftsmanshipSection />
        <CollectionSection />
        <SpecificationsSection />
        <FinalRevealSection />
      </main>
      <Footer />
      <Experience />
    </>
  );
}
