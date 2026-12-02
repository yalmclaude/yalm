import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/Brand";
import { QuoteContact } from "@/components/QuoteContact";
import { BookingForm } from "@/components/BookingForm";
import { formatPrice, formatHours, depositLabel, hasDeposit, parseDurationOptions } from "@/lib/format";
import { SplitPhotos } from "@/components/SpinBadge";
import { packPhotos } from "@/components/PackCard";

export const dynamic = "force-dynamic";

export default async function PackPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [pack] = await prisma.pack.findMany({
    where: { slug: decodeURIComponent(slug) },
    include: { items: { include: { product: { include: { images: { orderBy: { order: "asc" }, take: 1 } } } } } },
    take: 1,
  });

  if (!pack || !pack.isAvailable) {
    notFound();
  }
  const durations = parseDurationOptions(pack.durationOptions);

  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-background">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 py-14 sm:px-8 md:grid-cols-2 lg:gap-16 lg:py-20">
          <div>
            {packPhotos(pack).length > 0 && (
              <div>
                <SplitPhotos
                  urls={packPhotos(pack)}
                  alt={pack.name}
                  badgeId="badge-pack-page"
                  className="mb-6 rounded-[2rem]"
                />
              </div>
            )}
            <p className="label-caps text-ink/60">Formule</p>
            <h1 className="mt-3 font-serif text-5xl leading-[0.95] tracking-[-0.02em] text-ink sm:text-6xl">
              {pack.name}
            </h1>
            <p className="mt-5 leading-relaxed text-ink/70">{pack.description}</p>

            <div className="mt-6">
              <p className="text-sm font-medium text-ink">Cette formule inclut :</p>
              <ul className="mt-2 space-y-1 text-sm text-ink/75">
                {pack.items.map((item) => (
                  <li key={item.id}>
                    • {item.quantity > 1 ? `${item.quantity}× ` : ""}
                    {item.product.name}
                  </li>
                ))}
              </ul>
            </div>

            {pack.quoteOnly ? (
              <p className="mt-6 text-sm text-ink/75">
                Tarif : <span className="font-semibold text-ink">sur devis</span>
              </p>
            ) : (
            <div className="mt-6 space-y-1.5 text-sm text-ink/75">
              {durations.length > 0 ? (
                <div>
                  <p>Tarifs selon la durée :</p>
                  <ul className="mt-1 space-y-0.5">
                    {durations.map((d) => (
                      <li key={d.hours}>
                        {formatHours(d.hours)} — <span className="font-semibold text-ink">{formatPrice(d.priceCents)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p>
                  Prix : <span className="font-semibold text-ink">{formatPrice(pack.priceCents)}</span>
                </p>
              )}
              <p>
                {hasDeposit(pack.depositType, pack.depositValue)
                  ? `Acompte requis : ${depositLabel(pack.depositType, pack.depositValue)}`
                  : "Paiement intégral à la réservation"}
              </p>
              {pack.cautionCents > 0 && <p>Caution (remboursable) : {formatPrice(pack.cautionCents)}</p>}
            </div>
            )}
          </div>

          {pack.quoteOnly ? (
            <QuoteContact title="Cette formule est sur devis" />
          ) : (
          <BookingForm
            packId={pack.id}
            priceCents={pack.priceCents}
            depositType={pack.depositType}
            depositValue={pack.depositValue}
            allowFullPayment={pack.allowFullPayment}
            cautionCents={pack.cautionCents}
            durationOptions={durations}
            title="Réserver cette formule"
          />
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
