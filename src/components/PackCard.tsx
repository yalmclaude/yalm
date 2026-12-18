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

// A formule as a wide editorial row: the included prestations' photos as arches on one
// side, its name, content and price on the other (sides alternate from one row to the next).
export function PackRow({ pack, index }: { pack: PackCardData; index: number }) {
  const photos = packPhotos(pack);
  const flip = index % 2 === 1;
  return (
    <Link
      href={`/formules/${pack.slug}`}
      className={`group grid items-center gap-10 text-bordeaux md:grid-cols-2 lg:gap-20 ${flip ? "md:[&>*:first-child]:order-2" : ""}`}
    >
      <div className="flex justify-center gap-4 sm:gap-5">
        {photos.map((url, i) => (
          <div
            key={url}
            className={`relative aspect-[3/4] w-1/2 max-w-[15rem] overflow-hidden rounded-t-full bg-beige-dark shadow-[0_24px_50px_-30px_rgba(78,13,21,0.55)] ${
              i === 1 ? "mt-12 sm:mt-16" : ""
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={url}
              alt={pack.items[i]?.product.name ?? pack.name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          </div>
        ))}
      </div>
      <div>
        <p className="label-caps text-bordeaux/45">Formule {String(index + 1).padStart(2, "0")}</p>
        <h2 className="mt-3 font-serif text-3xl uppercase tracking-[0.06em] sm:text-4xl">{pack.name}</h2>
        {pack.description && <p className="mt-5 max-w-md leading-relaxed text-bordeaux/70">{pack.description}</p>}
        {pack.items.length > 0 && (
          <div className="mt-7">
            <p className="label-caps text-bordeaux/45">Inclus</p>
            <ul className="mt-3 divide-y divide-bordeaux/10 border-y border-bordeaux/10">
              {pack.items.map((item, i) => (
                <li key={i} className="flex items-baseline justify-between py-3">
                  <span className="font-serif text-lg">{item.product.name}</span>
                  {item.quantity > 1 && <span className="text-sm text-bordeaux/60">× {item.quantity}</span>}
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="mt-7 flex flex-wrap items-end justify-between gap-6">
          <div>
            <PackPrice pack={pack} />
          </div>
          <span className="rounded-full bg-bordeaux px-7 py-3.5 label-caps text-cream transition-colors group-hover:bg-bordeaux-light">
            Voir la formule
          </span>
        </div>
      </div>
    </Link>
  );
}

// Entry point to the "formule personnalisée" builder: a wide bordeaux band.
export function CustomFormulaBand({ minItems, discountPercent }: { minItems: number; discountPercent: number }) {
  const facts = [
    { big: "Au choix", small: "Vos prestations" },
    { big: String(minItems), small: "Prestations minimum" },
    ...(discountPercent > 0 ? [{ big: `−${discountPercent} %`, small: "Sur le total" }] : []),
  ];
  return (
    <Link
      href="/formules/personnalisee"
      className="group block rounded-[2rem] bg-bordeaux px-6 py-14 text-center text-cream sm:px-12 sm:py-20"
    >
      <p className="label-caps text-cream/55">À composer vous-même</p>
      <h2 className="mt-4 font-serif text-3xl uppercase tracking-[0.06em] sm:text-4xl">Formule personnalisée</h2>
      <p className="mx-auto mt-4 max-w-md leading-relaxed text-cream/75">
        Choisissez vous-même vos prestations, et profitez d&apos;un tarif avantageux.
      </p>
      <div className="mx-auto mt-10 grid max-w-2xl divide-cream/15 sm:grid-cols-3 sm:divide-x">
        {facts.map((f) => (
          <div key={f.small} className="py-4 sm:py-0">
            <p className="font-serif text-3xl">{f.big}</p>
            <p className="mt-1 label-caps text-cream/55">{f.small}</p>
          </div>
        ))}
      </div>
      <span className="mt-10 inline-block rounded-full bg-cream px-8 py-3.5 label-caps text-bordeaux transition-colors group-hover:bg-white">
        Composer ma formule
      </span>
    </Link>
  );
}
