import { SectionTitle } from "@/components/Brand";

type Step = {
  id: string;
  title: string;
  description: string;
};

// The steps as an editorial numbered list: hairline rows with a large outlined number,
// the title and its description; the first step links to the catalogue.
export function HowItWorksSection({ steps }: { steps: Step[] }) {
  if (steps.length === 0) return null;

  return (
    <section id="comment-ca-marche" className="bg-cream text-ink">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
        <SectionTitle eyebrow="Le processus" title="Comment ça marche ?" align="left" />

        <ol className="mt-14 border-t border-ink/15">
          {steps.map((step, index) => (
            <li key={step.id} className="step-card grid gap-4 border-b border-ink/15 py-10 sm:grid-cols-12 sm:gap-8">
              <span className="step-num font-serif text-[clamp(4rem,9vw,6.5rem)] leading-[0.8] text-stroke-bordeaux sm:col-span-3">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="sm:col-span-6">
                <h3 className="font-serif text-3xl tracking-[-0.01em] sm:text-4xl">{step.title}</h3>
                <p className="mt-3 max-w-xl leading-relaxed text-ink/65">{step.description}</p>
              </div>
              {index === 0 && (
                <div className="sm:col-span-3 sm:text-right">
                  <a href="/prestations" className="btn btn-ghost">
                    Voir le catalogue
                  </a>
                </div>
              )}
            </li>
          ))}
        </ol>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-6">
          <p className="max-w-md font-serif text-2xl italic leading-snug text-ink/80">
            Une question avant de réserver ? Nous vous répondons rapidement.
          </p>
          <a href="/contact" className="btn btn-primary">
            Nous contacter
          </a>
        </div>
      </div>
    </section>
  );
}
