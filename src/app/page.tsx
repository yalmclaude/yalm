import { SiteHeader } from "@/components/SiteHeader";
import { HeroSection } from "@/components/HeroSection";

// Home: one composed screen (no scrolling on computers): header, then the hero.
export default function HomePage() {
  return (
    <div className="flex min-h-svh flex-col lg:h-svh lg:overflow-hidden">
      <SiteHeader />
      <main className="flex flex-1 flex-col bg-cream">
        <HeroSection />
      </main>
    </div>
  );
}
