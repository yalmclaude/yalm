import Link from "next/link";
import { Ornament, SectionTitle } from "@/components/Brand";

// Home: a full-width photo with the title centred over it, then three centred "univers"
// (photo, name, short line) leading to the main pages.

const UNIVERS = [
  {
    href: "/prestations",
    title: "Nos prestations",
    text: "Photobooth, 360°, livre d'or audio, décoration et signalétique.",
    img: "/galerie/photobooth-360.webp",
    alt: "Photobooth 360°",
  },
  {
    href: "/formules",
    title: "Nos formules",
    text: "Des offres réunies, ou votre formule composée sur mesure.",
    img: "/galerie/miroir-photobooth-deco.webp",
    alt: "Miroir photobooth décoré",
  },
  {
    href: "/comment-ca-marche",
    title: "Comment ça marche",
    text: "De la réservation au jour J, en quelques étapes simples.",
    img: "/galerie/miroir-et-livre-dor-audio.webp",
    alt: "Miroir photobooth et livre d'or audio",
  },
];

export function HeroSection() {
  return (
    <>
      <section className="relative flex min-h-[min(calc(100svh-4.5rem),50rem)] items-center justify-center overflow-hidden bg-ink text-cream">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/accueil-salle.webp"
          alt=""
          width={1536}
          height={1024}
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/40 to-black/55" />
        <div className="relative mx-auto max-w-3xl px-5 py-24 text-center">
          <p className="label-caps text-cream/80">Yalm Events</p>
          <h1 className="mt-6 font-serif text-[clamp(2.6rem,7vw,5.2rem)] leading-[1.05]">
            Créons ensemble vos moments inoubliables
          </h1>
          <Ornament tone="light" className="mt-8" />
          <p className="mx-auto mt-8 max-w-xl text-[1.05rem] leading-relaxed text-cream/85">
            Photobooth, vidéo, décoration et signalétique sur mesure pour vos mariages, anniversaires et
            événements.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link href="/formules" className="btn btn-cream">
              Nos formules
            </Link>
            <Link href="/prestations" className="btn btn-outline-cream">
              Nos prestations
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-cream py-20 text-ink sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionTitle eyebrow="Découvrir" title="Nos univers" />
          <div className="mt-14 grid gap-12 sm:grid-cols-3 sm:gap-8">
            {UNIVERS.map((u) => (
              <Link key={u.href} href={u.href} className="group block text-center">
                <div className="aspect-[4/5] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={u.img}
                    alt={u.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <h3 className="mt-6 font-serif text-2xl">{u.title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-ink/70">{u.text}</p>
                <span className="mt-4 inline-block label-caps border-b border-ink/30 pb-1 transition-colors group-hover:border-ink">
                  Découvrir
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
