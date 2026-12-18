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

        {/* Computers: the film full screen, the title over it. Phones and tablets: the film is
            landscape, so it plays whole in the middle of the screen while a blurred, darkened copy
            fills the rest behind the transparent header, the title above it and the buttons below. */}
        <section className="relative flex min-h-svh w-full flex-col justify-center overflow-hidden bg-bordeaux-rich pb-12 pt-32 text-center text-cream lg:h-svh lg:min-h-0 lg:items-center lg:p-0">
          {first && (
            <div aria-hidden className="absolute inset-0 lg:hidden">
              <video
                src={first.url}
                poster={first.poster}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                tabIndex={-1}
                className="h-full w-full scale-125 object-cover blur-2xl"
              />
              <div className="absolute inset-0 bg-black/45" />
            </div>
          )}
          <div className="relative order-2 my-8 aspect-[457/333] w-full lg:absolute lg:inset-0 lg:my-0 lg:aspect-auto">
            {first && <FullVideo url={first.url} poster={first.poster} title={first.title} />}
            <div aria-hidden className="absolute inset-0 hidden bg-gradient-to-b from-black/50 via-black/40 to-black/55 lg:block" />
          </div>
          <div className="contents lg:relative lg:mx-auto lg:block lg:max-w-3xl lg:px-5">
            <h1 className="relative order-1 px-5 font-serif uppercase leading-[1.15] tracking-[0.04em] text-[clamp(1.8rem,5vw,3.2rem)] lg:px-0">
              Créons ensemble vos moments inoubliables
            </h1>
            <p className="relative order-3 mx-auto max-w-xl px-5 text-[0.95rem] leading-relaxed text-cream/85 lg:mt-6 lg:px-0">
              Photobooth, vidéo, décoration et signalétique sur mesure pour vos mariages, anniversaires et événements.
            </p>
            <div className="relative order-4 mt-8 flex flex-wrap justify-center gap-3 px-5 lg:mt-9 lg:px-0">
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
