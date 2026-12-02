import Link from "next/link";

// The home screen: title, line and buttons on the left; on the right a tall arch photo
// with a smaller arch overlapping it.
export function HeroSection() {
  return (
    <section className="flex flex-1 flex-col text-ink">
      <div className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-6 px-5 py-6 sm:gap-10 sm:px-8 lg:grid-cols-[1.25fr_1fr] lg:gap-12 lg:py-12">
        <div className="order-2 text-center lg:order-1 lg:text-left">
          <p className="anim-in hidden label-caps text-taupe sm:block">Photobooth · Vidéo · Décoration · Signalétique</p>
          <h1 style={{ "--d": "0.1s" } as React.CSSProperties} className="anim-in mt-3 text-[clamp(2.3rem,5vw,4.5rem)] leading-[1.02] sm:mt-5">
            Créons ensemble vos moments inoubliables
          </h1>
          <p style={{ "--d": "0.25s" } as React.CSSProperties} className="anim-in mx-auto mt-4 max-w-md text-sm leading-relaxed text-ink/75 sm:mt-6 sm:text-base lg:mx-0">
            Des prestations élégantes et sur mesure pour vos mariages, anniversaires et événements.
          </p>
          <div style={{ "--d": "0.4s" } as React.CSSProperties} className="anim-in mt-6 flex flex-wrap justify-center gap-3 sm:mt-8 lg:justify-start">
            <Link href="/formules" className="btn btn-primary">
              Nos formules
            </Link>
            <Link href="/prestations" className="btn btn-ghost">
              Nos prestations
            </Link>
          </div>
        </div>

        <div className="relative order-1 mx-auto w-full max-w-[11.5rem] sm:max-w-xs lg:order-2 lg:max-w-[25rem]">
          <div style={{ "--d": "0.15s" } as React.CSSProperties} className="anim-photo arch aspect-[3/4] bg-beige-dark lg:aspect-auto lg:h-[min(68svh,36rem)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/accueil-salle.webp"
              alt="Salle de réception décorée : fleurs blanches, tables dressées et lustres"
              width={1536}
              height={1024}
              fetchPriority="high"
              className="h-full w-full object-cover object-[50%_40%]"
            />
          </div>
          <div style={{ "--d": "0.7s" } as React.CSSProperties} className="anim-in arch absolute -bottom-6 -left-10 hidden w-[38%] border-[6px] border-cream sm:block lg:-left-16">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/galerie/miroir-photobooth-deco.webp"
              alt="Miroir photobooth décoré d'un voile bordeaux"
              className="aspect-[3/4] w-full object-cover"
            />
          </div>
        </div>
      </div>

    </section>
  );
}
