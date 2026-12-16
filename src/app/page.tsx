import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/Brand";
import { getHomeVideos } from "@/lib/settings";

// Rendered on every request so videos added in the admin show up immediately.
export const dynamic = "force-dynamic";

// Home: videos only, from the very top. The first one fills the screen behind the
// transparent header with the title and buttons over it; the others follow, each full
// screen. Without any video yet, a bordeaux screen holds the title.
export default async function HomePage() {
  const videos = await getHomeVideos();
  const [first, ...rest] = videos;

  return (
    <>
      <main className="relative flex-1 overflow-x-clip bg-bordeaux">
        <SiteHeader overlay />

        <section className="relative flex h-svh w-full items-center justify-center overflow-hidden bg-bordeaux-rich">
          {first && <FullVideo url={first.url} title={first.title} />}
          <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/25 to-black/55" />
          <div className="relative mx-auto max-w-3xl px-5 text-center text-cream">
            <h1 className="font-serif uppercase leading-[1.15] tracking-[0.04em] text-[clamp(1.8rem,5vw,3.2rem)]">
              Créons ensemble vos moments inoubliables
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-[0.95rem] leading-relaxed text-cream/85">
              Photobooth, vidéo, décoration et signalétique sur mesure pour vos mariages, anniversaires et événements.
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <Link href="/formules" className="btn btn-cream">
                Nos formules
              </Link>
              <Link
                href="/prestations"
                className="btn border border-cream/70 text-cream transition-colors hover:bg-cream hover:text-bordeaux"
              >
                Nos prestations
              </Link>
            </div>
          </div>
        </section>

        {rest.map((v) => (
          <section key={v.url} className="relative h-svh w-full overflow-hidden bg-black">
            <FullVideo url={v.url} title={v.title} />
            {v.title && <Caption text={v.title} />}
          </section>
        ))}
      </main>
      <SiteFooter />
    </>
  );
}

function FullVideo({ url, title }: { url: string; title: string }) {
  return (
    <video
      src={url}
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      aria-label={title || "Vidéo YALM Events"}
      className="absolute inset-0 h-full w-full object-cover"
    />
  );
}

function Caption({ text }: { text: string }) {
  return (
    <p className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-5 pb-10 pt-24 text-center text-lg tracking-[0.04em] text-cream sm:text-2xl">
      {text}
    </p>
  );
}
