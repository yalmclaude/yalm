import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/Brand";

// Home videos, served from the site itself (public/videos) rather than Vercel Blob, whose
// Hobby transfer quota the videos kept exhausting. To change them, replace the files.
const VIDEOS = [
  { url: "/videos/accueil-1.mp4", poster: "/videos/accueil-1-poster.jpg", title: "" },
  { url: "/videos/accueil-2.mp4", poster: "/videos/accueil-2-poster.jpg", title: "" },
];

// Home: videos only, from the very top. The first one fills the screen behind the
// transparent header with the title and buttons over it; the others follow, each full
// screen. Without any video yet, a bordeaux screen holds the title.
export default function HomePage() {
  const [first, ...rest] = VIDEOS;

  return (
    <>
      <main className="relative flex-1 overflow-x-clip bg-bordeaux">
        <SiteHeader overlay />

        {/* Phones and tablets: the film at its own (landscape) format behind the transparent header, the
            title below it, so nothing is cropped. Computers: full screen, title over it. */}
        <section className="relative w-full overflow-hidden bg-bordeaux-rich lg:flex lg:h-svh lg:items-center lg:justify-center lg:pt-0">
          <div className="relative aspect-[457/333] w-full lg:absolute lg:inset-0 lg:aspect-auto">
            {first && <FullVideo url={first.url} poster={first.poster} title={first.title} />}
            <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-black/55 via-transparent to-transparent lg:via-black/40 lg:to-black/55" />
          </div>
          <div className="relative mx-auto max-w-3xl px-5 py-12 text-center text-cream lg:py-0">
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

        {rest.map((v, i) => (
          <div key={v.url}>
            {i === 0 && <PhotoBand />}
          <section className="relative aspect-[457/333] w-full overflow-hidden bg-black lg:aspect-auto lg:h-svh">
            <FullVideo url={v.url} poster={v.poster} title={v.title} />
            {v.title && <Caption text={v.title} />}
          </section>
          </div>
        ))}
      </main>
      <SiteFooter />
    </>
  );
}

function FullVideo({ url, poster, title }: { url: string; poster: string; title: string }) {
  return (
    <video
      src={url}
      poster={poster}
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

// Band between the two videos: four stills taken from the films themselves.
const INSTANTS = [
  { src: "/videos/instant-1.webp", alt: "Mains de la mariée ornées de henné" },
  { src: "/videos/instant-2.webp", alt: "Coffret de velours vert brodé d'or" },
  { src: "/videos/instant-3.webp", alt: "Les mariés front contre front au coucher du soleil" },
  { src: "/videos/instant-4.webp", alt: "La mariée sous les colliers de fleurs pendant la cérémonie" },
];

function Still({ p, className }: { p: (typeof INSTANTS)[number]; className: string }) {
  return (
    <div className={`overflow-hidden rounded-2xl ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={p.src}
        alt={p.alt}
        loading="lazy"
        className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
      />
    </div>
  );
}

function PhotoBand() {
  return (
    <section id="en-images" className="bg-cream px-5 py-20 text-bordeaux sm:px-8 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <p className="label-caps text-bordeaux/55">En images</p>
          <h2 className="mt-4 text-[clamp(1.4rem,3vw,2rem)] leading-snug">Des instants qui restent</h2>
        </div>
        {/* Mosaic: the couple large on the left, the henna wide top right, two portraits below. */}
        <div className="mx-auto mt-12 grid max-w-5xl grid-cols-2 gap-3 sm:gap-4 lg:aspect-[16/10] lg:grid-cols-4 lg:grid-rows-2">
          <Still p={INSTANTS[2]} className="col-span-2 aspect-[4/5] lg:row-span-2 lg:aspect-auto" />
          <Still p={INSTANTS[0]} className="col-span-2 aspect-[16/10] lg:aspect-auto" />
          <Still p={INSTANTS[1]} className="aspect-[4/5] lg:aspect-auto" />
          <Still p={INSTANTS[3]} className="aspect-[4/5] lg:aspect-auto" />
        </div>
      </div>
    </section>
  );
}
