import { SiteHeader } from "@/components/SiteHeader";
import { HeroSection } from "@/components/HeroSection";
import { ServicesMarquee } from "@/components/ServicesMarquee";
import { SiteFooter } from "@/components/Brand";
import { getHomeVideos } from "@/lib/settings";

// Rendered on every request so videos added in the admin show up immediately.
export const dynamic = "force-dynamic";

// Home: the introduction, then the videos added in the admin ("Vidéos de l'accueil"),
// each one full screen.
// Prestations, formules, the process and contact each have their own page.
export default async function HomePage() {
  const videos = await getHomeVideos();

  return (
    <>
      <SiteHeader />
      <main className="flex-1 overflow-x-clip bg-cream">
        <HeroSection />
        <ServicesMarquee />

        {/* Each video fills the whole screen, one under the other. */}
        {videos.map((v) => (
          <section key={v.url} className="relative h-svh w-full overflow-hidden bg-black">
            <video
              src={v.url}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              aria-label={v.title || "Vidéo YALM Events"}
              className="absolute inset-0 h-full w-full object-cover"
            />
            {v.title && (
              <p className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-5 pb-10 pt-24 text-center text-lg tracking-[0.04em] text-cream sm:text-2xl">
                {v.title}
              </p>
            )}
          </section>
        ))}
      </main>
      <SiteFooter />
    </>
  );
}
