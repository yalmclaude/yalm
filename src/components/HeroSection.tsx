import Link from "next/link";

// The whole home screen: the main photo filling the space under the header, with the
// title, a short line and the two buttons centred over it; legal links at the bottom.
export function HeroSection() {
  return (
    <section className="relative flex flex-1 items-center justify-center overflow-hidden bg-ink text-cream">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/accueil-salle.webp"
        alt=""
        width={1536}
        height={1024}
        fetchPriority="high"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/40 to-black/60" />

      <div className="relative mx-auto max-w-3xl px-5 text-center">
        <p className="label-caps text-cream/80">Yalm Events</p>
        <h1 className="mt-5 text-[clamp(2.2rem,6vw,4.4rem)] leading-[1.08]">Créons ensemble vos moments inoubliables</h1>
        <p className="mx-auto mt-6 max-w-xl text-[1rem] leading-relaxed text-cream/85">
          Photobooth, vidéo, décoration et signalétique sur mesure pour vos mariages, anniversaires et événements.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link href="/formules" className="btn btn-cream">
            Nos formules
          </Link>
          <Link href="/prestations" className="btn btn-outline-cream">
            Nos prestations
          </Link>
        </div>
      </div>

      <p className="absolute inset-x-0 bottom-4 px-5 text-center text-[0.7rem] text-cream/60">
        © {new Date().getFullYear()} YALM Events ·{" "}
        <a href="/mentions-legales" className="hover:text-cream">
          Mentions légales
        </a>{" "}
        ·{" "}
        <a href="/cgv" className="hover:text-cream">
          CGV
        </a>
      </p>
    </section>
  );
}
