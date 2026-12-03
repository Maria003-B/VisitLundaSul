import { BusinessesSection } from "@/components/sections/BusinessesSection";
import { ContactNewsletterSection } from "@/components/sections/ContactNewsletterSection";
import { DestinationsSection } from "@/components/sections/DestinationsSection";
import { GallerySection } from "@/components/sections/GallerySection";
import { HeritageSection } from "@/components/sections/HeritageSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { HistorySection } from "@/components/sections/HistorySection";
import { InteractiveMapSection } from "@/components/sections/InteractiveMapSection";
import { InvestmentsSection } from "@/components/sections/InvestmentsSection";
import { MunicipalitiesSection } from "@/components/sections/MunicipalitiesSection";
import { NewsAgendaSection } from "@/components/sections/NewsAgendaSection";
import { ProvincialFaqSection } from "@/components/sections/ProvincialFaqSection";
import { ProvincialOverviewSection } from "@/components/sections/ProvincialOverviewSection";
import { VisitorInformationSection } from "@/components/sections/VisitorInformationSection";

export default function HomePage() {
  return (
    <div className="home-page">
      <HeroSection />
      <MunicipalitiesSection />
      <ProvincialOverviewSection />
      <DestinationsSection />
      <HeritageSection />
      <InvestmentsSection />
      <InteractiveMapSection />
      <BusinessesSection />
      <NewsAgendaSection />
      <VisitorInformationSection />
      <GallerySection />
      <HistorySection />
      <ProvincialFaqSection />
      <ContactNewsletterSection />
    </div>
  );
}
