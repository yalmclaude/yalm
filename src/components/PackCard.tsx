import { CONTACT_PHONE } from "@/lib/contact";
import Link from "next/link";
import { formatPrice, parseDurationOptions, paymentTermsLabel, startingPriceCents } from "@/lib/format";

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

// Price block shared by the cards: big price, small payment terms underneath.
function PackPrice({ pack }: { pack: PackCardData }) {
  if (pack.quoteOnly)
    return (
      <>
        <p className="text-2xl">Sur devis</p>
        <p className="mt-1 text-xs text-bordeaux/60">Au {CONTACT_PHONE}</p>
      </>
    );
  const options = parseDurationOptions(pack.durationOptions);
  return (
    <>
      <p className="text-2xl">
        {options.length > 0 && <span className="text-sm text-bordeaux/60">Dès </span>}
        {formatPrice(startingPriceCents(pack.priceCents, options))}
      </p>
      <p className="mt-1 text-xs text-bordeaux/60">{paymentTermsLabel(pack.depositType, pack.depositValue)}</p>
    </>
  );
}

export function PackCard({ pack }: { pack: PackCardData }) {
  const photo = packPhotos(pack)[0];
  return (
    <Link
      href={`/formules/${pack.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-bordeaux/10 bg-cream-light text-bordeaux transition-shadow duration-300 hover:shadow-[0_18px_40px_rgba(74,16,21,0.12)]"
    >
      {/* Whole photo shown (no crop) over a blurred copy of itself filling the frame. */}
      <div className="relative aspect-[4/3] overflow-hidden bg-beige-dark/40">
        {photo && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo} alt="" aria-hidden loading="lazy" className="absolute inset-0 h-full w-full scale-125 object-cover blur-2xl brightness-75" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo}
              alt={pack.name}
              loading="lazy"
              className="relative h-full w-full object-contain transition-transform duration-700 group-hover:scale-[1.04]"
            />
          </>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <h3 className="text-xl font-medium">{pack.name}</h3>
        {pack.description && <p className="mt-2 text-sm leading-relaxed text-bordeaux/70">{pack.description}</p>}
        {pack.items.length > 0 && (
          <ul className="mt-5 space-y-2 text-sm">
            {pack.items.map((item, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="mt-0.5 text-bordeaux/50" aria-hidden>
                  ✓
                </span>
                {item.quantity > 1 ? `${item.quantity} × ` : ""}
                {item.product.name}
              </li>
            ))}
          </ul>
        )}
        <div className="flex-1" />
        <div className="mt-6 border-t border-bordeaux/10 pt-5">
          <PackPrice pack={pack} />
          <span className="mt-5 block rounded-full bg-bordeaux px-5 py-3 text-center label-caps text-cream transition-colors group-hover:bg-bordeaux-light">
            Voir la formule
          </span>
        </div>
      </div>
    </Link>
  );
}

// Entry point to the "formule personnalisée" builder: the one bordeaux card, so it stands out.
export function CustomFormulaCard({ minItems, discountPercent }: { minItems: number; discountPercent: number }) {
  return (
    <Link
      href="/formules/personnalisee"
      className="group flex flex-col rounded-2xl bg-bordeaux p-6 text-cream transition-shadow duration-300 hover:shadow-[0_18px_40px_rgba(74,16,21,0.25)] sm:p-7"
    >
      <p className="label-caps text-cream/60">À composer vous-même</p>
      <h3 className="mt-3 text-xl font-medium">Formule personnalisée</h3>
      <p className="mt-2 text-sm leading-relaxed text-cream/75">
        Choisissez vous-même vos prestations, et profitez d&apos;un tarif avantageux.
      </p>
      <ul className="mt-5 space-y-2 text-sm">
        {["Vos prestations au choix", `${minItems} prestations minimum`, ...(discountPercent > 0 ? [`−${discountPercent} % sur le total`] : [])].map((t) => (
          <li key={t} className="flex items-start gap-2.5">
            <span className="mt-0.5 text-cream/50" aria-hidden>
              ✓
            </span>
            {t}
          </li>
        ))}
      </ul>
      <div className="flex-1" />
      <span className="mt-8 block rounded-full bg-cream px-5 py-3 text-center label-caps text-bordeaux transition-colors group-hover:bg-white">
        Composer ma formule
      </span>
    </Link>
  );
}
