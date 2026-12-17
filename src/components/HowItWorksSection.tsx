import Link from "next/link";
import { SectionTitle } from "@/components/Brand";
import { HowItWorksVideo } from "@/components/HowItWorksVideo";
import { CGV_RULES } from "@/lib/legal";
import { CONTACT_PHONE, phoneHref } from "@/lib/contact";

// The essentials a visitor wants after the film, taken from the CGV so they stay in sync.
const FACTS = [
  { k: `${CGV_RULES.depositPercent} %`, v: "d'acompte pour bloquer votre date" },
  { k: `J-${CGV_RULES.balanceDaysBefore}`, v: "dernier délai pour régler le solde en ligne" },
  { k: `${CGV_RULES.filesKeptMonths} mois`, v: "pour retrouver vos souvenirs dans votre coffret" },
];

export function HowItWorksSection() {
  return (
    <section id="comment-ca-marche" className="relative bg-cream py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionTitle index="03" eyebrow="Le processus" title="Comment ça marche ?" align="left" />

        <div className="-mx-5 mt-14 sm:mx-0 sm:mt-16">
          <HowItWorksVideo />
        </div>

        <div className="mx-auto mt-16 max-w-4xl text-center text-bordeaux sm:mt-20">
          <p className="label-caps text-bordeaux/55">Bon à savoir</p>
          <div className="mt-8 grid gap-8 sm:grid-cols-3 sm:gap-6">
            {FACTS.map((f) => (
              <div key={f.k} className="border-t border-bordeaux/15 pt-5">
                <p className="text-2xl">{f.k}</p>
                <p className="mx-auto mt-2 max-w-[15rem] text-sm leading-relaxed text-bordeaux/70">{f.v}</p>
              </div>
            ))}
          </div>

          <div className="mt-14 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/prestations"
              className="w-full rounded-full bg-bordeaux px-7 py-3.5 label-caps text-cream transition-colors hover:bg-bordeaux-light sm:w-auto"
            >
              Voir nos prestations
            </Link>
            <Link
              href="/formules"
              className="w-full rounded-full border border-bordeaux px-7 py-3.5 label-caps transition-colors hover:bg-bordeaux hover:text-cream sm:w-auto"
            >
              Voir nos formules
            </Link>
          </div>
          <p className="mt-6 text-sm text-bordeaux/70">
            Une question ?{" "}
            <a href={phoneHref(CONTACT_PHONE)} className="underline underline-offset-4 hover:text-bordeaux">
              {CONTACT_PHONE}
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
