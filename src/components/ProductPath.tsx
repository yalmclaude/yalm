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

/* Geometry of the desktop "path" (in rem). Items alternate left / right, each one D lower
   than the previous. Around each photo, a half circle of radius R faces the centre; an
   S-shaped line joins the outer point of one half circle to the next one. */
const WIDTH = 64; // container
const PHOTO_W = 13;
const PHOTO_H = 10;
const SIDE = 3; // photo distance from the container edge
const R = 15.5; // half-circle radius (wraps the photo and its text)
const D = 17; // vertical step between two items
const TOP = R + 1; // centre of the half circles

const LIFT = 3.5; // photo + text block sits this much above the circle centre
const cxLeft = SIDE + PHOTO_W / 2;
const cxRight = WIDTH - SIDE - PHOTO_W / 2;
const arcLeft = cxLeft + R; // outer point of a left item's half circle
const arcRight = cxRight - R; // outer point of a right item's half circle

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

function Photo({ product, off, className = "" }: { product: ProductWithImages; off: boolean; className?: string }) {
  const cover = product.images[0]?.url;
  return (
    <div className={`overflow-hidden rounded-xl bg-beige-dark ${className}`}>
      {cover ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={cover}
          alt={product.name}
          loading="lazy"
          className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${off ? "grayscale" : ""}`}
        />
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

export function ProductPath({ products }: { products: ProductWithImages[] }) {
  if (products.length === 0) return null;
  const height = TOP + (products.length - 1) * D + R + 1;

  return (
    <>
      {/* Desktop: the winding path */}
      <div className="relative mx-auto hidden xl:block" style={{ width: `${WIDTH}rem`, height: `${height}rem` }}>
        {products.slice(0, -1).map((p, i) => {
          const fromLeft = i % 2 === 0;
          return (
            <svg
              key={`line-${p.id}`}
              aria-hidden
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute text-bordeaux/35"
              style={{ left: `${arcLeft}rem`, width: `${arcRight - arcLeft}rem`, top: `${TOP + i * D}rem`, height: `${D}rem` }}
            >
              <path
                d={fromLeft ? "M0 0 C45 0 55 100 100 100" : "M100 0 C55 0 45 100 0 100"}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          );
        })}

        {products.map((p, i) => {
          const left = i % 2 === 0;
          const off = !p.isAvailable;
          const cx = left ? cxLeft : cxRight;
          const cy = TOP + i * D;
          return (
            <div key={p.id}>
              {/* Half circle facing the centre */}
              <span
                aria-hidden
                className="absolute border-bordeaux/35"
                style={{
                  top: `${cy - R}rem`,
                  left: left ? `${cx}rem` : `${cx - R}rem`,
                  width: `${R}rem`,
                  height: `${2 * R}rem`,
                  borderStyle: "solid",
                  borderWidth: left ? "1.5px 1.5px 1.5px 0" : "1.5px 0 1.5px 1.5px",
                  borderRadius: left ? `0 ${R}rem ${R}rem 0` : `${R}rem 0 0 ${R}rem`,
                }}
              />
              <Wrap
                product={p}
                off={off}
                className="absolute text-center"
                style={{ left: `${cx - PHOTO_W / 2}rem`, top: `${cy - PHOTO_H / 2 - LIFT}rem`, width: `${PHOTO_W}rem` }}
              >
                <Photo product={p} off={off} className="h-[10rem] shadow-[0_20px_40px_-25px_rgba(78,13,21,0.5)]" />
                <div className="mt-4">
                  <Info product={p} off={off} />
                </div>
              </Wrap>
            </div>
          );
        })}
      </div>

      {/* Phones and tablets: one column */}
      <div className="mx-auto grid max-w-md gap-14 xl:hidden">
        {products.map((p) => {
          const off = !p.isAvailable;
          return (
            <Wrap key={p.id} product={p} off={off} className="text-center">
              <Photo product={p} off={off} className="aspect-[13/10]" />
              <div className="mt-4">
                <Info product={p} off={off} />
              </div>
            </Wrap>
          );
        })}
      </div>
    </>
  );
}
