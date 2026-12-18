import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/Brand";
import { CGV_RULES } from "@/lib/legal";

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

        <section className="relative flex h-svh w-full items-center justify-center overflow-hidden bg-bordeaux-rich">
          {first && <FullVideo url={first.url} poster={first.poster} title={first.title} />}
          <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/40 to-black/55" />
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

        {rest.map((v, i) => (
          <div key={v.url}>
            <Interlude index={i} />
          <section className="relative h-svh w-full overflow-hidden bg-black">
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

// Short bands placed between two videos, cycling through what YALM offers. Facts only
// (services, the online coffret, the CGV rules).
const INTERLUDES = [
  {
    eyebrow: "Ce que nous faisons",
    title: "Un seul interlocuteur pour tout votre événement",
    items: [
      { k: "Souvenirs", v: "Photobooth, photobooth 360°, box photo et livre d'or audio" },
      { k: "Décor", v: "Décoration et signalétique personnalisées à vos prénoms et à vos couleurs" },
      { k: "Images", v: "Photo et vidéo pour garder chaque moment de la journée" },
    ],
  },
  {
    eyebrow: "Après la fête",
    title: "Tous vos souvenirs réunis dans un coffret en ligne",
    items: [
      { k: "Photos & vidéos", v: "Les images de votre événement rassemblées au même endroit" },
      { k: "Messages audio", v: "Les mots laissés par vos invités dans le livre d'or" },
      { k: "Privé", v: "Accessible uniquement avec votre identifiant et votre code" },
    ],
  },
  {
    eyebrow: "Bon à savoir",
    title: "Réserver avec YALM, simplement",
    items: [
      { k: `${CGV_RULES.depositPercent} %`, v: "d'acompte pour bloquer votre date" },
      { k: `${CGV_RULES.includedTravelKm} km`, v: "de déplacement inclus autour de Cergy" },
      { k: `${CGV_RULES.filesKeptMonths} mois`, v: "de conservation de vos photos et vidéos" },
    ],
  },
];

function Interlude({ index }: { index: number }) {
  const it = INTERLUDES[index % INTERLUDES.length];
  return (
    <section className="bg-cream px-5 py-16 text-bordeaux sm:px-8 sm:py-20">
      <div className="mx-auto max-w-5xl text-center">
        <p className="label-caps text-bordeaux/55">{it.eyebrow}</p>
        <h2 className="mx-auto mt-4 max-w-2xl font-serif text-[clamp(1.4rem,3vw,2rem)] leading-snug">{it.title}</h2>
        <div className="mt-10 grid gap-8 sm:grid-cols-3 sm:gap-6">
          {it.items.map((x) => (
            <div key={x.k} className="border-t border-bordeaux/15 pt-5">
              <p className="font-serif text-xl">{x.k}</p>
              <p className="mx-auto mt-2 max-w-[16rem] text-sm leading-relaxed text-bordeaux/70">{x.v}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
