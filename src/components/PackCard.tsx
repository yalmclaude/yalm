import Link from "next/link";
import { formatPrice, parseDurationOptions, paymentTermsLabel, startingPriceCents } from "@/lib/format";
import { SplitPhotos } from "@/components/SpinBadge";

type PackCardProduct = { product: { name: string; images?: { url: string }[] }; quantity: number };

// Photos shown for a formule: one per included prestation (its main photo), else the
// formule's own image.
export function packPhotos(pack: { imageUrl: string | null; items: PackCardProduct[] }) {
  const fromItems = pack.items.map((i) => i.product.images?.[0]?.url).filter((u): u is string => Boolean(u));
  if (fromItems.length > 0) return fromItems.slice(0, 2);
  return pack.imageUrl ? [pack.imageUrl] : [];
}

type PackCardData = {
  slug: string;
  name: string;
  description: string;
  priceCents: number;
  depositType: "FIXED" | "PERCENT";
  depositValue: number;
  imageUrl: string | null;
  durationOptions: unknown;
  quoteOnly: boolean;
  items: PackCardProduct[];
};

const CARD =
  "reveal group flex h-full flex-col rounded-[2rem] border border-ink/10 bg-cream-light p-5 text-ink shadow-[0_24px_50px_-35px_rgba(78,13,21,0.45)] transition-colors duration-300 hover:border-ink/40 sm:p-6";

export function PackCard({ pack }: { pack: PackCardData }) {
  const photos = packPhotos(pack);
  const durations = parseDurationOptions(pack.durationOptions);
  return (
    <Link href={`/formules/${pack.slug}`} className={CARD}>
      {photos.length > 0 ? (
        <SplitPhotos urls={photos} alt={pack.name} className="mb-6 rounded-[1.5rem]" zoomOnHover />
      ) : (
        <div className="mb-6 flex aspect-[4/3] items-center justify-center rounded-[1.5rem] bg-ink font-serif text-5xl text-cream">Y</div>
      )}
      <p className="label-caps text-taupe">Formule</p>
      <h4 className="mt-2 font-serif text-[2.1rem] leading-tight">{pack.name}</h4>
      <p className="mt-3 text-sm leading-relaxed text-ink/65">{pack.description}</p>
      {pack.items.length > 0 && (
        <ul className="mt-5 space-y-1.5 border-t border-ink/10 pt-4 text-sm">
          {pack.items.map((item, i) => (
            <li key={i} className="flex items-baseline gap-3">
              <span className="text-taupe">—</span>
              {item.quantity > 1 ? `${item.quantity}× ` : ""}
              {item.product.name}
            </li>
          ))}
        </ul>
      )}
      <div className="flex-1" />
      <div className="mt-6 flex items-end justify-between border-t border-ink/15 pt-4">
        {pack.quoteOnly ? (
          <>
            <span className="text-lg font-normal">Sur devis</span>
            <span className="text-xs text-ink/55">Appelez-nous</span>
          </>
        ) : (
          <>
            <span className="text-lg font-normal">
              {durations.length > 0 && <span className="text-sm">Dès </span>}
              {formatPrice(startingPriceCents(pack.priceCents, durations))}
            </span>
            <span className="text-right text-xs text-ink/55">{paymentTermsLabel(pack.depositType, pack.depositValue)}</span>
          </>
        )}
      </div>
    </Link>
  );
}

// Entry point to the "formule personnalisée" builder, shown alongside the ready-made formules.
export function CustomFormulaCard({ minItems }: { minItems: number }) {
  return (
    <Link href="/formules/personnalisee" className={`${CARD} !bg-ink !text-cream hover:!border-bordeaux`}>
      <div className="mb-6 aspect-[4/3] overflow-hidden rounded-[1.5rem]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/galerie/colonnes-plissees.webp"
          alt="Colonnes plissées de décoration"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
      </div>
      <p className="label-caps text-cream/55">À composer</p>
      <h4 className="mt-2 font-serif text-[2.1rem] leading-tight">Formule personnalisée</h4>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-cream/70">
        Composez votre propre formule à partir de {minItems} prestations, à un tarif avantageux.
      </p>
      <div className="mt-6 flex items-end justify-between border-t border-cream/20 pt-4">
        <span className="text-base font-normal">Dès {minItems} prestations</span>
        <span className="label-caps transition-transform group-hover:translate-x-1">Composer →</span>
      </div>
    </Link>
  );
}
