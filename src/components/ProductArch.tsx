import Link from "next/link";
import type { Product } from "@prisma/client";
import { formatPrice, parseDurationOptions, paymentTermsLabel } from "@/lib/format";
import { canBuy, canRent, startingPrice } from "@/lib/pricing";

type ProductWithImages = Product & { images: { url: string }[] };

function priceLine(product: ProductWithImages) {
  if (product.quoteOnly) return { price: "Sur devis", terms: "Appelez-nous" };
  const start = startingPrice(product);
  const hasFrom = start.hasRange || parseDurationOptions(product.durationOptions).length > 1;
  return {
    price: `${hasFrom ? "Dès " : ""}${formatPrice(start.priceCents)}`,
    terms:
      canBuy(product) && canRent(product)
        ? "À louer ou à garder"
        : canBuy(product)
          ? "À garder"
          : paymentTermsLabel(product.depositType, product.depositValue),
  };
}

// One prestation in the staggered "arches" layout: an arch-topped photo with a thin
// offset arch outline behind it, then its number, name, a short description and price.
export function ProductArch({ product, number }: { product: ProductWithImages; number: number }) {
  const cover = product.images[0]?.url;
  const off = !product.isAvailable;
  const { price, terms } = priceLine(product);

  const body = (
    <>
      <div className="relative mx-auto w-full max-w-[22rem]">
        {/* Offset arch outline */}
        <span
          aria-hidden
          className="absolute inset-0 translate-x-3 translate-y-3 rounded-t-full border border-bordeaux/25 transition-transform duration-700 group-hover:translate-x-1.5 group-hover:translate-y-1.5"
        />
        <div className="relative aspect-[3/4] overflow-hidden rounded-t-full bg-beige-dark">
          {cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={cover}
              alt={product.name}
              loading="lazy"
              className={`h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105 ${off ? "grayscale" : ""}`}
            />
          ) : (
            <div className="flex h-full items-center justify-center font-serif text-4xl text-bordeaux/30">Y</div>
          )}
        </div>
      </div>

      <div className="mx-auto mt-9 max-w-[22rem] text-center">
        <p className="label-caps text-bordeaux/45">{String(number).padStart(2, "0")}</p>
        <h4 className="mt-3 font-serif text-2xl tracking-[0.02em]">{product.name}</h4>
        {product.description && (
          <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-bordeaux/65">{product.description}</p>
        )}
        <span aria-hidden className="mx-auto mt-5 block h-px w-12 bg-bordeaux/25" />
        {off ? (
          <p className="mt-5 label-caps text-bordeaux/50">Bientôt de retour</p>
        ) : (
          <>
            <p className="mt-5 text-base">{price}</p>
            <p className="mt-1 text-xs text-bordeaux/55">{terms}</p>
            <span className="mt-5 inline-block border-b border-bordeaux/30 pb-1 label-caps transition-colors group-hover:border-bordeaux">
              Découvrir
            </span>
          </>
        )}
      </div>
    </>
  );

  return off ? (
    <div className="text-bordeaux opacity-60">{body}</div>
  ) : (
    <Link href={`/produits/${product.slug}`} className="group block text-bordeaux">
      {body}
    </Link>
  );
}

// Two columns where every second item sits lower, so the arches read left, right-lower,
// left, right-lower… One column on phones.
export function ArchGrid({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto grid max-w-5xl gap-y-20 sm:grid-cols-2 sm:gap-x-20 sm:gap-y-24 sm:pb-40 lg:gap-x-32 sm:[&>*:nth-child(even)]:translate-y-40">
      {children}
    </div>
  );
}
