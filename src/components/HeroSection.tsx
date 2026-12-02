import Link from "next/link";
import { CONTACT_PHONE, phoneHref } from "@/lib/contact";
import { SocialLinks } from "@/components/Brand";

// The home screen: title, line and buttons on the left; on the right a tall arch photo
// with a smaller arch overlapping it; a thin info line (phone, socials, legal) at the bottom.
export function HeroSection() {
  return (
    <section className="flex flex-1 flex-col text-ink">
      <div className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-6 px-5 py-6 sm:gap-10 sm:px-8 lg:grid-cols-[1.25fr_1fr] lg:gap-12 lg:py-6">
        <div className="order-2 text-center lg:order-1 lg:text-left">
          <p className="hidden label-caps text-taupe sm:block">Photobooth · Vidéo · Décoration · Signalétique</p>
          <h1 className="mt-3 text-[clamp(2.3rem,5vw,4.5rem)] leading-[1.02] sm:mt-5">
            Créons ensemble vos moments inoubliables
          </h1>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-ink/75 sm:mt-6 sm:text-base lg:mx-0">
            Des prestations élégantes et sur mesure pour vos mariages, anniversaires et événements.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3 sm:mt-8 lg:justify-start">
            <Link href="/formules" className="btn btn-primary">
              Nos formules
            </Link>
            <Link href="/prestations" className="btn btn-ghost">
              Nos prestations
            </Link>
          </div>
        </div>

        <div className="relative order-1 mx-auto w-full max-w-[11.5rem] sm:max-w-xs lg:order-2 lg:max-w-[25rem]">
          <div className="arch aspect-[3/4] bg-beige-dark lg:aspect-auto lg:h-[min(68svh,36rem)]">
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
          <div className="arch absolute -bottom-6 -left-10 hidden w-[38%] border-[6px] border-cream sm:block lg:-left-16">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/galerie/miroir-photobooth-deco.webp"
              alt="Miroir photobooth décoré d'un voile bordeaux"
              className="aspect-[3/4] w-full object-cover"
            />
          </div>
        </div>
      </div>

      <div className="border-t border-ink/10">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-center gap-x-6 gap-y-2 px-5 py-3 text-xs text-ink/60 sm:justify-between sm:px-8 sm:py-4">
          <a href={phoneHref(CONTACT_PHONE)} className="hover:text-ink">
            {CONTACT_PHONE}
          </a>
          <SocialLinks className="[&_a]:!h-8 [&_a]:!w-8 [&_svg]:h-4 [&_svg]:w-4" />
          <p>
            <a href="/mentions-legales" className="hover:text-ink">
              Mentions légales
            </a>{" "}
            ·{" "}
            <a href="/cgv" className="hover:text-ink">
              CGV
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
