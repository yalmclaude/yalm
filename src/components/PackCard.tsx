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
  "group flex h-full flex-col border border-ink/15 bg-cream-light p-6 text-ink transition-colors duration-300 hover:border-ink sm:p-7";

export function PackCard({ pack }: { pack: PackCardData }) {
  const photos = packPhotos(pack);
  const durations = parseDurationOptions(pack.durationOptions);
  return (
    <Link href={`/formules/${pack.slug}`} className={CARD}>
      {photos.length > 0 ? (
        <SplitPhotos urls={photos} alt={pack.name} className="mb-6" zoomOnHover />
      ) : (
        <div className="mb-6 flex aspect-[4/3] items-center justify-center bg-ink font-serif text-5xl text-cream">Y</div>
      )}
      <p className="label-caps text-ink/50">Formule</p>
      <h4 className="mt-2 font-serif text-3xl leading-tight tracking-[-0.01em]">{pack.name}</h4>
      <p className="mt-3 text-sm leading-relaxed text-ink/65">{pack.description}</p>
      {pack.items.length > 0 && (
        <ul className="mt-5 space-y-1.5 border-t border-ink/10 pt-4 text-sm">
          {pack.items.map((item, i) => (
            <li key={i} className="flex items-baseline gap-3">
              <span className="text-bordeaux">—</span>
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
            <span className="font-serif text-2xl">Sur devis</span>
            <span className="text-xs text-ink/55">Appelez-nous</span>
          </>
        ) : (
          <>
            <span className="font-serif text-2xl">
              {durations.length > 0 && <span className="text-base italic">Dès </span>}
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
      <div className="mb-6 aspect-[4/3] overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/galerie/colonnes-plissees.webp"
          alt="Colonnes plissées de décoration"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
      </div>
      <p className="label-caps text-cream/55">À composer</p>
      <h4 className="mt-2 font-serif text-3xl leading-tight tracking-[-0.01em]">Formule personnalisée</h4>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-cream/70">
        Composez votre propre formule à partir de {minItems} prestations, à un tarif avantageux.
      </p>
      <div className="mt-6 flex items-end justify-between border-t border-cream/20 pt-4">
        <span className="font-serif text-2xl">Dès {minItems} prestations</span>
        <span className="label-caps transition-transform group-hover:translate-x-1">Composer →</span>
      </div>
    </Link>
  );
}
