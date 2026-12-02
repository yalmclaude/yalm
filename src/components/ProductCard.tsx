import Link from "next/link";
import { formatPrice, parseDurationOptions, paymentTermsLabel } from "@/lib/format";
import { canBuy, canRent, startingPrice } from "@/lib/pricing";
import type { Product } from "@prisma/client";

type ProductWithImages = Product & { images: { url: string }[] };

// Every photo fills the same 4:5 frame with soft rounded corners (cropped to fit), so all
// cards line up; it zooms slightly on hover.
function FramedPhoto({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  return (
    <div className="overflow-hidden rounded-[1.75rem] relative aspect-[4/5] w-full bg-beige-dark">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${className}`}
      />
    </div>
  );
}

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

export function ProductCard({ product }: { product: ProductWithImages; index?: number }) {
  const coverUrl = product.images[0]?.url;

  if (!product.isAvailable) {
    return (
      <div className="opacity-60">
        {coverUrl ? (
          <FramedPhoto src={coverUrl} alt={product.name} className="grayscale" />
        ) : (
          <div className="overflow-hidden rounded-[1.75rem] flex aspect-[4/5] w-full items-center justify-center bg-beige-dark font-serif text-3xl text-ink/30">
            Y
          </div>
        )}
        <div className="pt-5 text-center">
          <h4 className="font-serif text-[1.9rem] text-ink/70">{product.name}</h4>
          <p className="mt-2 label-caps text-ink/50">Bientôt de retour</p>
        </div>
      </div>
    );
  }

  const { price, terms } = priceLine(product);

  return (
    <Link href={`/produits/${product.slug}`} className="reveal group block text-ink">
      {coverUrl ? (
        <FramedPhoto src={coverUrl} alt={product.name} />
      ) : (
        <div className="overflow-hidden rounded-[1.75rem] flex aspect-[4/5] w-full items-center justify-center bg-ink font-serif text-4xl text-cream">Y</div>
      )}
      <div className="pt-6 text-center">
        <h4 className="font-serif text-[1.9rem] leading-tight">{product.name}</h4>
        <p className="mt-2 label-caps text-taupe">{price}</p>
        <p className="mt-1.5 text-xs text-ink/55">{terms}</p>
      </div>
    </Link>
  );
}
