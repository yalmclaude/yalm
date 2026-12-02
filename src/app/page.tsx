import { SiteHeader } from "@/components/SiteHeader";
import { HeroSection } from "@/components/HeroSection";
import { SiteFooter } from "@/components/Brand";

// Home: the hero fills the first screen under the header, then the footer.
export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main className="flex min-h-[calc(100svh-4.5rem)] flex-col bg-cream">
        <HeroSection />
      </main>
      <SiteFooter />
    </>
  );
}
