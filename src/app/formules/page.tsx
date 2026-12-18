import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { SiteHeader } from "@/components/SiteHeader";
import { CustomFormulaBand, PackRow } from "@/components/PackCard";
import { getCustomFormulaSettings } from "@/lib/settings";
import { SectionTitle, SiteFooter } from "@/components/Brand";

export const metadata: Metadata = { title: "Nos formules — YALM Events" };

export const dynamic = "force-dynamic";

export default async function FormulesPage() {
  const packs = await prisma.pack.findMany({
    where: { isAvailable: true },
    include: { items: { include: { product: { include: { images: { orderBy: { order: "asc" }, take: 1 } } } } } },
    orderBy: { name: "asc" },
  });
  const customFormula = await getCustomFormulaSettings();

  return (
    <>
      <SiteHeader />
      <main className="flex-1 overflow-x-clip bg-cream text-bordeaux">
        <section id="formules" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20 sm:px-8 sm:py-28">
          <SectionTitle index="02" eyebrow="Des offres combinées" title="Nos formules" align="left" />
          <p className="mt-6 max-w-md leading-relaxed text-bordeaux/70">
            Plusieurs prestations réunies, à un prix plus doux. Choisissez la vôtre ou composez-la.
          </p>
          <div className="mt-20 space-y-28 sm:mt-24 sm:space-y-36">
            {packs.map((pack, i) => (
              <PackRow key={pack.id} pack={pack} index={i} />
            ))}
          </div>
          {customFormula.enabled && (
            <div className="mt-28 sm:mt-36">
              <CustomFormulaBand minItems={customFormula.minItems} discountPercent={customFormula.discountPercent} />
            </div>
          )}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
