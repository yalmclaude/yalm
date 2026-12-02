import { SiteHeader } from "@/components/SiteHeader";
import { HeroSection } from "@/components/HeroSection";
import { ServicesMarquee } from "@/components/ServicesMarquee";
import { SiteFooter } from "@/components/Brand";

// Home: the introduction only. Prestations, formules, the process and contact each have
// their own page (header tabs).
export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 overflow-x-clip bg-cream">
        <HeroSection />
        <ServicesMarquee />
      </main>
      <SiteFooter />
    </>
  );
}
