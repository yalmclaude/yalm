import Link from "next/link";
// Editorial home: an issue line, a large Bodoni headline with an italic accent, the copy
// and CTAs, next to a tall captioned photo; then a numbered index of the site's sections.

const INDEX = [
  { n: "01", href: "/prestations", title: "Prestations", text: "Photobooth, 360°, livre d'or audio, décoration…" },
  { n: "02", href: "/formules", title: "Formules", text: "Nos offres combinées ou votre formule sur mesure." },
  { n: "03", href: "/comment-ca-marche", title: "Comment ça marche", text: "De la réservation au jour J, en quelques étapes." },
];

export function HeroSection() {
  return (
    <>
      <section className="bg-cream text-ink">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex items-center justify-between gap-6 border-b border-ink/15 py-4 label-caps text-ink/55">
            <span>Photobooth · Vidéo · Décoration · Signalétique</span>
            <span className="hidden sm:inline">Tous vos événements</span>
          </div>

          <div className="grid gap-12 py-14 sm:py-20 lg:grid-cols-12 lg:gap-10">
            <div className="flex flex-col justify-center lg:col-span-7">
              <h1 className="font-serif text-[clamp(3rem,9vw,7.5rem)] leading-[0.92] tracking-[-0.03em]">
                L&apos;art de
                <br />
                <em className="text-bordeaux">célébrer</em>
              </h1>
              <p className="mt-8 max-w-md text-[1.02rem] leading-relaxed text-ink/70">
                Photobooth, vidéo, décoration et signalétique sur mesure. Nous imaginons chaque détail pour que
                votre jour reste gravé.
              </p>
              <div className="mt-10 flex flex-wrap gap-3">
                <Link href="/formules" className="btn btn-primary">
                  Nos formules
                  <span className="btn-arrow" aria-hidden>
                    →
                  </span>
                </Link>
                <a href="/prestations" className="btn btn-ghost">
                  Nos prestations
                </a>
              </div>
            </div>

            <figure className="lg:col-span-5">
              <div className="aspect-[4/5] overflow-hidden bg-beige-dark">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/hero-salle.webp"
                  srcSet="/hero-salle-900.webp 1000w, /hero-salle.webp 1672w"
                  sizes="(min-width: 1024px) 40vw, 92vw"
                  alt="Salle de réception décorée en bordeaux et blanc, arche fleurie et lustre"
                  width={1672}
                  height={941}
                  fetchPriority="high"
                  className="h-full w-full object-cover object-[50%_45%]"
                />
              </div>
              <figcaption className="mt-3 flex justify-between label-caps text-ink/50">
                <span>Décoration — arche fleurie</span>
                <span>YALM</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section className="border-t border-ink/15 bg-cream text-ink">
        <ol className="mx-auto grid max-w-7xl sm:grid-cols-3">
          {INDEX.map((item, i) => (
            <li key={item.href} className={i > 0 ? "border-t border-ink/15 sm:border-l sm:border-t-0" : ""}>
              <a href={item.href} className="group block px-5 py-10 transition-colors hover:bg-ink hover:text-cream sm:px-8 sm:py-14">
                <span className="label-caps text-ink/50 group-hover:text-cream/60">N° {item.n}</span>
                <span className="mt-4 block font-serif text-3xl tracking-[-0.01em] sm:text-4xl">{item.title}</span>
                <span className="mt-3 block text-sm text-ink/60 group-hover:text-cream/70">{item.text}</span>
                <span className="mt-6 block label-caps">Découvrir →</span>
              </a>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
