import Link from "next/link";
import { formatPrice, parseDurationOptions, paymentTermsLabel } from "@/lib/format";
import { canBuy, canRent, startingPrice } from "@/lib/pricing";
import type { Product } from "@prisma/client";

type ProductWithImages = Product & { images: { url: string }[] };

// Every photo fills the same square-cornered 4:5 frame (cropped to fit), so all cards
// line up; it zooms slightly on hover.
function FramedPhoto({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  return (
    <div className="relative aspect-[4/5] w-full overflow-hidden bg-beige-dark">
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
          <div className="flex aspect-[4/5] w-full items-center justify-center bg-beige-dark font-serif text-3xl text-ink/30">
            Y
          </div>
        )}
        <div className="border-b border-ink/15 py-4">
          <h4 className="font-serif text-2xl text-ink/70">{product.name}</h4>
          <p className="mt-2 label-caps text-ink/50">Bientôt de retour</p>
        </div>
      </div>
    );
  }

  const { price, terms } = priceLine(product);

  return (
    <Link href={`/produits/${product.slug}`} className="group block text-ink">
      {coverUrl ? (
        <FramedPhoto src={coverUrl} alt={product.name} />
      ) : (
        <div className="flex aspect-[4/5] w-full items-center justify-center bg-ink font-serif text-4xl text-cream">Y</div>
      )}
      <div className="border-b border-ink/15 py-4 transition-colors group-hover:border-ink">
        <div className="flex items-baseline justify-between gap-4">
          <h4 className="font-serif text-2xl leading-tight tracking-[-0.01em]">{product.name}</h4>
          <span className="shrink-0 text-sm font-medium">{price}</span>
        </div>
        <div className="mt-2 flex items-center justify-between gap-4 text-xs text-ink/55">
          <span>{terms}</span>
          <span className="label-caps text-ink/0 transition-colors group-hover:text-ink">Découvrir →</span>
        </div>
      </div>
    </Link>
  );
}
