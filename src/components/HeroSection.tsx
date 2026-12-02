import Link from "next/link";

// Home: a large Bodoni headline with the copy and CTAs next to a tall photo, then three
// photo tiles leading to the main pages.

const TILES = [
  { href: "/prestations", title: "Nos prestations", img: "/galerie/photobooth-360.webp", alt: "Photobooth 360°" },
  { href: "/formules", title: "Nos formules", img: "/galerie/miroir-photobooth-deco.webp", alt: "Miroir photobooth décoré" },
  { href: "/comment-ca-marche", title: "Comment ça marche", img: "/galerie/miroir-et-livre-dor-audio.webp", alt: "Miroir photobooth et livre d'or audio" },
];

export function HeroSection() {
  return (
    <>
      <section className="bg-cream text-ink">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-12 lg:gap-10">
          <div className="flex flex-col justify-center lg:col-span-6">
            <h1 className="font-serif text-[clamp(3rem,9vw,7.5rem)] leading-[0.92] tracking-[-0.03em]">
              L&apos;art de
              <br />
              <em>célébrer</em>
            </h1>
            <p className="mt-8 max-w-md text-[1.02rem] leading-relaxed text-ink/75">
              Photobooth, vidéo, décoration et signalétique sur mesure. Nous imaginons chaque détail pour que votre
              jour reste gravé.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/formules" className="btn btn-primary">
                Nos formules
                <span className="btn-arrow" aria-hidden>
                  →
                </span>
              </Link>
              <Link href="/prestations" className="btn btn-ghost">
                Nos prestations
              </Link>
            </div>
          </div>

          <div className="aspect-[4/5] overflow-hidden bg-beige-dark lg:col-span-6 lg:aspect-auto lg:min-h-[36rem]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/accueil-salle.webp"
              alt="Salle de réception décorée : tables dressées, fleurs blanches et lustres"
              width={1536}
              height={1024}
              fetchPriority="high"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="bg-cream pb-16 sm:pb-24">
        <div className="mx-auto grid max-w-7xl gap-4 px-5 sm:grid-cols-3 sm:px-8">
          {TILES.map((t) => (
            <Link key={t.href} href={t.href} className="group relative block aspect-[4/3] overflow-hidden bg-ink sm:aspect-[4/5]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={t.img}
                alt={t.alt}
                loading="lazy"
                className="h-full w-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-105"
              />
              <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-black/70 to-transparent px-6 pb-6 pt-20 text-cream">
                <span className="font-serif text-3xl leading-tight">{t.title}</span>
                <span className="text-xl transition-transform group-hover:translate-x-1" aria-hidden>
                  →
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
