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

function Check({ light }: { light?: boolean }) {
  return (
    <span
      aria-hidden
      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[0.65rem] ${light ? "bg-cream/15 text-cream" : "bg-bordeaux/10 text-bordeaux"}`}
    >
      ✓
    </span>
  );
}

// Pricing card for a formule (no photo): name, big price, what is included, button.
export function PackCard({ pack }: { pack: PackCardData }) {
  return (
    <Link
      href={`/formules/${pack.slug}`}
      className="group flex flex-col rounded-[1.75rem] border border-bordeaux/15 bg-cream-light p-8 text-bordeaux transition-shadow duration-300 hover:shadow-[0_24px_50px_-24px_rgba(74,16,21,0.3)] sm:p-10"
    >
      <p className="label-caps text-bordeaux/50">Formule</p>
      <h2 className="mt-3 font-serif text-2xl sm:text-3xl">{pack.name}</h2>
      <div className="mt-6 [&>p:first-child]:text-4xl [&>p:first-child]:font-serif">
        <PackPrice pack={pack} />
      </div>
      {pack.description && <p className="mt-6 text-sm leading-relaxed text-bordeaux/70">{pack.description}</p>}
      <div className="my-7 h-px bg-bordeaux/10" />
      <ul className="space-y-3.5">
        {pack.items.map((item, i) => (
          <li key={i} className="flex items-start gap-3">
            <Check />
            {item.quantity > 1 ? `${item.quantity} × ` : ""}
            {item.product.name}
          </li>
        ))}
      </ul>
      <div className="flex-1" />
      <span className="mt-10 block rounded-full bg-bordeaux px-6 py-4 text-center label-caps text-cream transition-colors group-hover:bg-bordeaux-light">
        Voir la formule
      </span>
    </Link>
  );
}

// Same card in bordeaux for the "formule personnalisée" builder.
export function CustomFormulaCard({ minItems, discountPercent }: { minItems: number; discountPercent: number }) {
  return (
    <Link
      href="/formules/personnalisee"
      className="group flex flex-col rounded-[1.75rem] bg-bordeaux p-8 text-cream transition-shadow duration-300 hover:shadow-[0_24px_50px_-24px_rgba(74,16,21,0.5)] sm:p-10"
    >
      <p className="label-caps text-cream/55">À composer vous-même</p>
      <h2 className="mt-3 font-serif text-2xl sm:text-3xl">Formule personnalisée</h2>
      <div className="mt-6">
        <p className="font-serif text-4xl">{discountPercent > 0 ? `−${discountPercent} %` : "Sur mesure"}</p>
        <p className="mt-1 text-xs text-cream/60">{discountPercent > 0 ? "Sur le total de vos prestations" : "Vos prestations, votre formule"}</p>
      </div>
      <p className="mt-6 text-sm leading-relaxed text-cream/75">
        Choisissez vous-même vos prestations, et profitez d&apos;un tarif avantageux.
      </p>
      <div className="my-7 h-px bg-cream/15" />
      <ul className="space-y-3.5">
        {["Vos prestations au choix", `${minItems} prestations minimum`, "Réduction calculée automatiquement"].map((t) => (
          <li key={t} className="flex items-start gap-3">
            <Check light />
            {t}
          </li>
        ))}
      </ul>
      <div className="flex-1" />
      <span className="mt-10 block rounded-full bg-cream px-6 py-4 text-center label-caps text-bordeaux transition-colors group-hover:bg-white">
        Composer ma formule
      </span>
    </Link>
  );
}
