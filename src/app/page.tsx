import { SiteHeader } from "@/components/SiteHeader";
import { HeroSection } from "@/components/HeroSection";

// Home: a single screen (no scrolling): the header and the main photo with the title.
// The other pages have their own tabs; legal links sit at the bottom of the photo.
export default function HomePage() {
  return (
    <div className="flex h-svh flex-col overflow-hidden">
      <SiteHeader />
      <main className="flex flex-1 flex-col bg-cream">
        <HeroSection />
      </main>
    </div>
  );
}
