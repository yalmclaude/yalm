import { CONTACT_PHONE } from "@/lib/contact";
import Link from "next/link";
import type { Product } from "@prisma/client";
import { formatPrice, parseDurationOptions, paymentTermsLabel } from "@/lib/format";
import { canBuy, canRent, startingPrice } from "@/lib/pricing";

type ProductWithImages = Product & { images: { url: string }[] };

function priceLine(product: ProductWithImages) {
  if (product.quoteOnly) return { price: "Sur devis", terms: `Au ${CONTACT_PHONE}` };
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

function Info({ product, off }: { product: ProductWithImages; off: boolean }) {
  const { price, terms } = priceLine(product);
  return (
    <>
      <h4 className="font-serif text-xl tracking-[0.02em]">{product.name}</h4>
      {off ? (
        <p className="mt-2 label-caps text-bordeaux/50">Bientôt de retour</p>
      ) : (
        <>
          <p className="mt-1.5 text-sm">{price}</p>
          <p className="mt-0.5 text-xs text-bordeaux/55">{terms}</p>
          <span className="mt-3 inline-block border-b border-bordeaux/30 pb-0.5 label-caps transition-colors group-hover:border-bordeaux">
            Découvrir
          </span>
        </>
      )}
    </>
  );
}

// The photo itself is a half disc whose round side faces the centre of the page.
function HalfDisc({ product, off, side }: { product: ProductWithImages; off: boolean; side: "left" | "right" }) {
  const cover = product.images[0]?.url;
  return (
    <div
      className={`relative h-72 w-36 shrink-0 overflow-hidden bg-beige-dark shadow-[0_24px_50px_-30px_rgba(78,13,21,0.55)] sm:h-96 sm:w-48 lg:h-[34rem] lg:w-[17rem] ${
        side === "left" ? "rounded-r-full" : "rounded-l-full"
      }`}
    >
      {cover ? (
        // Whole photo (not zoomed in) over a blurred copy of itself filling the half disc.
        <div className={`h-full w-full transition-transform duration-700 group-hover:scale-105 ${off ? "grayscale" : ""}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cover} alt="" aria-hidden loading="lazy" className="absolute inset-0 h-full w-full scale-150 object-cover blur-2xl brightness-90" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cover} alt={product.name} loading="lazy" className="relative h-full w-full object-contain" />
        </div>
      ) : (
        <div className="flex h-full items-center justify-center font-serif text-3xl text-bordeaux/30">Y</div>
      )}
    </div>
  );
}

function Wrap({ product, off, className, style, children }: {
  product: ProductWithImages;
  off: boolean;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  return off ? (
    <div className={`text-bordeaux opacity-60 ${className ?? ""}`} style={style}>
      {children}
    </div>
  ) : (
    <Link href={`/produits/${product.slug}`} className={`group block text-bordeaux ${className ?? ""}`} style={style}>
      {children}
    </Link>
  );
}

// Zigzag of half discs: left item (photo on the left, text beside it), then right item a
// little lower (text, then the photo on the right), and so on.
export function ProductPath({ products }: { products: ProductWithImages[] }) {
  if (products.length === 0) return null;
  return (
    <div className="mx-auto grid max-w-6xl gap-y-28 px-2 pb-24 sm:px-8 lg:grid-cols-2 lg:gap-x-24 lg:gap-y-44 lg:px-12 lg:pb-80 lg:[&>*:nth-child(even)]:translate-y-64">
      {products.map((p, i) => {
        const left = i % 2 === 0;
        const off = !p.isAvailable;
        return (
          <Wrap
            key={p.id}
            product={p}
            off={off}
            className={`flex items-center gap-8 sm:gap-12 ${left ? "" : "flex-row-reverse text-right"}`}
          >
            <HalfDisc product={p} off={off} side={left ? "left" : "right"} />
            <div className="min-w-0">
              <p className="label-caps text-bordeaux/45">{String(i + 1).padStart(2, "0")}</p>
              <div className="mt-3">
                <Info product={p} off={off} />
              </div>
            </div>
          </Wrap>
        );
      })}
    </div>
  );
}
