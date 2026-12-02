import Link from "next/link";
import { SectionTitle } from "@/components/Brand";

type Step = {
  id: string;
  title: string;
  description: string;
};

// The process: one centred column per step (fine numeral, title, text), then
// a rounded bordeaux band inviting to book or get in touch.
export function HowItWorksSection({ steps }: { steps: Step[] }) {
  if (steps.length === 0) return null;
  const cols = steps.length >= 3 ? "lg:grid-cols-3" : steps.length === 2 ? "sm:grid-cols-2" : "";

  return (
    <section id="comment-ca-marche" className="bg-cream text-ink">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
        <SectionTitle eyebrow="Le processus" title="Comment ça marche ?" />
        <p className="mx-auto mt-6 max-w-xl text-center leading-relaxed text-ink/75">
          Réserver votre prestation se fait en quelques étapes simples, entièrement en ligne.
        </p>

        <ol className={`mt-14 grid gap-6 sm:grid-cols-2 ${cols}`}>
          {steps.map((step, index) => {
            return (
              <li key={step.id} className="reveal rounded-[2rem] border border-ink/10 bg-cream-light px-6 py-10 text-center">
                <p className="font-serif text-6xl leading-none text-taupe">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h2 className="mt-4 font-serif text-3xl leading-snug">{step.title}</h2>
                <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-ink/70">{step.description}</p>
              </li>
            );
          })}
        </ol>

        <div className="reveal mt-20 flex flex-col items-center gap-6 rounded-[2rem] bg-ink px-8 py-12 text-center text-cream">
          <p className="font-serif text-[clamp(2rem,4vw,3rem)] leading-tight">Prêt à réserver votre date ?</p>
          <p className="text-sm text-cream/75">Choisissez vos prestations ou posez-nous vos questions.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/prestations" className="btn btn-cream">
              Voir les prestations
            </Link>
            <Link href="/contact" className="btn btn-outline-cream">
              Nous contacter
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
