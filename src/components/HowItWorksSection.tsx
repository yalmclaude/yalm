import Link from "next/link";

type Step = {
  id: string;
  title: string;
  description: string;
};

// One photo per step, in order (cycled if the admin adds more steps).
const STEP_PHOTOS = [
  { src: "/galerie/photobooth-360-plateau.webp", alt: "Plateau du photobooth 360°" },
  { src: "/galerie/miroir-photobooth-duo.webp", alt: "Invités devant le miroir photobooth" },
  { src: "/galerie/photobooth-360-invite.webp", alt: "Invité sur le photobooth 360°" },
  { src: "/galerie/miroir-photobooth-invites.webp", alt: "Invités devant le miroir photobooth" },
];

// The process as photo cards (photo, numbered badge, title, text), then a bordeaux band
// inviting to book or get in touch.
export function HowItWorksSection({ steps }: { steps: Step[] }) {
  if (steps.length === 0) return null;
  const cols = steps.length >= 3 ? "lg:grid-cols-3" : steps.length === 2 ? "sm:grid-cols-2" : "";

  return (
    <section id="comment-ca-marche" className="bg-cream text-ink">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="label-caps text-ink/60">Le processus</p>
          <h1 className="mt-4 font-serif text-[clamp(2.6rem,6vw,4.5rem)] leading-[1] tracking-[-0.02em]">
            Comment ça marche&nbsp;?
          </h1>
          <p className="mt-5 leading-relaxed text-ink/75">
            Réserver votre prestation se fait en quelques étapes simples, entièrement en ligne.
          </p>
        </div>

        <ol className={`mt-14 grid gap-8 sm:grid-cols-2 ${cols}`}>
          {steps.map((step, index) => {
            const photo = STEP_PHOTOS[index % STEP_PHOTOS.length];
            return (
              <li key={step.id} className="flex flex-col border border-ink/15 bg-cream-light">
                <div className="relative">
                  <div className="aspect-[4/3] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photo.src} alt={photo.alt} loading="lazy" className="h-full w-full object-cover" />
                  </div>
                  <span className="absolute -bottom-6 left-6 grid h-12 w-12 place-items-center rounded-full bg-ink font-serif text-xl text-cream ring-4 ring-cream-light">
                    {index + 1}
                  </span>
                </div>
                <div className="flex flex-1 flex-col px-6 pb-7 pt-10">
                  <h2 className="font-serif text-2xl leading-snug">{step.title}</h2>
                  <p className="mt-3 text-sm leading-relaxed text-ink/70">{step.description}</p>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="mt-16 flex flex-col items-start justify-between gap-6 bg-ink px-8 py-10 text-cream sm:flex-row sm:items-center sm:px-12">
          <div>
            <p className="font-serif text-3xl">Prêt à réserver votre date ?</p>
            <p className="mt-2 text-sm text-cream/75">Choisissez vos prestations ou posez-nous vos questions.</p>
          </div>
          <div className="flex flex-wrap gap-3">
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
