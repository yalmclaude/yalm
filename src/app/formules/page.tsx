import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { SiteHeader } from "@/components/SiteHeader";
import { CustomFormulaCard, PackCard } from "@/components/PackCard";
import { getCustomFormulaSettings } from "@/lib/settings";
import { SiteFooter } from "@/components/Brand";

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
      <main className="flex-1 bg-cream text-bordeaux">
        <section id="formules" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-16 sm:px-8 sm:py-24">
          <div className="text-center">
            <p className="label-caps text-bordeaux/55">Des offres combinées</p>
            <h1 className="mt-4 text-3xl sm:text-4xl">Nos formules</h1>
            <p className="mx-auto mt-4 max-w-md leading-relaxed text-bordeaux/70">
              Plusieurs prestations réunies, à un prix plus doux. Choisissez la vôtre ou composez-la.
            </p>
          </div>
          <div className="mt-14 flex flex-wrap justify-center gap-6 [&>*]:w-full sm:[&>*]:w-[calc(50%-0.75rem)] lg:[&>*]:w-[calc((100%-3rem)/3)]">
            {packs.map((pack) => (
              <PackCard key={pack.id} pack={pack} />
            ))}
            {customFormula.enabled && <CustomFormulaCard minItems={customFormula.minItems} discountPercent={customFormula.discountPercent} />}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
