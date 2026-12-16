import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { SiteHeader } from "@/components/SiteHeader";
import { ArchGrid, ProductArch } from "@/components/ProductArch";
import { SectionTitle, SiteFooter } from "@/components/Brand";

export const metadata: Metadata = { title: "Nos prestations — YALM Events" };

// Rendered on every request so admin changes (prices, availability) show up immediately.
export const dynamic = "force-dynamic";

export default async function PrestationsPage() {
  const categories = await prisma.category.findMany({
    orderBy: { order: "asc" },
    include: {
      products: {
        orderBy: { name: "asc" },
        include: { images: { orderBy: { order: "asc" } } },
      },
    },
  });
  const unavailable = categories.flatMap((c) => c.products.filter((p) => !p.isAvailable));

  return (
    <>
      <SiteHeader />
      <main className="flex-1 overflow-x-clip bg-cream">
        <section id="prestations" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-20 sm:px-8 sm:py-28">
          <SectionTitle index="01" eyebrow="Notre catalogue" title="Nos prestations" align="left" />

          {categories.map((category) => {
            const available = category.products.filter((p) => p.isAvailable);
            if (available.length === 0) return null;
            return (
              <div key={category.id} className="mt-20 sm:mt-28">
                <div data-fade-up className="mb-16 flex items-end justify-between gap-6 border-b border-bordeaux/15 pb-4">
                  <h3 className="font-serif text-xl uppercase tracking-[0.08em] text-bordeaux sm:text-2xl">
                    {category.name}
                  </h3>
                  <span className="label-caps text-bordeaux/50">({String(available.length).padStart(2, "0")})</span>
                </div>
                <ArchGrid>
                  {available.map((product, index) => (
                    <ProductArch key={product.id} product={product} number={index + 1} />
                  ))}
                </ArchGrid>
              </div>
            );
          })}

          {unavailable.length > 0 && (
            <div className="mt-20">
              <h3 className="mb-10 border-b border-bordeaux/10 pb-4 font-serif text-xl uppercase tracking-[0.08em] text-bordeaux/40 sm:text-2xl">
                Bientôt de retour
              </h3>
              <ArchGrid>
                {unavailable.map((product, index) => (
                  <ProductArch key={product.id} product={product} number={index + 1} />
                ))}
              </ArchGrid>
            </div>
          )}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
