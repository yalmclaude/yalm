import { SiteHeader } from "@/components/SiteHeader";
import { HeroSection } from "@/components/HeroSection";
import { ServicesMarquee } from "@/components/ServicesMarquee";
import { SectionTitle, SiteFooter } from "@/components/Brand";
import { getHomeVideos } from "@/lib/settings";

// Rendered on every request so videos added in the admin show up immediately.
export const dynamic = "force-dynamic";

// Home: the introduction, then the videos added in the admin ("Vidéos de l'accueil").
// Prestations, formules, the process and contact each have their own page.
export default async function HomePage() {
  const videos = await getHomeVideos();
  const cols = videos.length === 1 ? "max-w-md mx-auto" : videos.length === 2 ? "sm:grid-cols-2 max-w-4xl mx-auto" : "sm:grid-cols-2 lg:grid-cols-3";

  return (
    <>
      <SiteHeader />
      <main className="flex-1 overflow-x-clip bg-cream">
        <HeroSection />
        <ServicesMarquee />

        {videos.length > 0 && (
          <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
            <SectionTitle eyebrow="Nos événements" title="En vidéo" />
            <div className={`mt-12 grid gap-8 ${cols}`}>
              {videos.map((v) => (
                <figure key={v.url}>
                  <video
                    src={v.url}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    aria-label={v.title || "Vidéo YALM Events"}
                    className="aspect-[4/5] w-full rounded-[1.5rem] bg-bordeaux/10 object-cover"
                  />
                  {v.title && <figcaption className="mt-4 text-center text-sm text-bordeaux/75">{v.title}</figcaption>}
                </figure>
              ))}
            </div>
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
