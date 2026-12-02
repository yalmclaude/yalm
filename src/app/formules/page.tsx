import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { SiteHeader } from "@/components/SiteHeader";
import { CustomFormulaCard, PackCard } from "@/components/PackCard";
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
      <main className="flex-1 overflow-x-clip bg-bordeaux-rich">
          <section id="formules" className="relative scroll-mt-24 overflow-hidden py-24 text-cream sm:py-32">
            {/* Giant outlined word drifting behind the cards */}
            <p
              aria-hidden
              data-parallax="0.4"
              className="pointer-events-none absolute -right-[5%] top-6 select-none font-script text-[clamp(9rem,26vw,24rem)] leading-none text-cream/[0.05]"
            >
              formules
            </p>
            <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
              <SectionTitle index="02" eyebrow="Des offres combinées" title="Nos formules" tone="light" align="left" />
              <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {packs.map((pack) => (
                  <PackCard key={pack.id} pack={pack} />
                ))}
                {customFormula.enabled && <CustomFormulaCard minItems={customFormula.minItems} />}
              </div>
            </div>
          </section>
      </main>
      <SiteFooter />
    </>
  );
}
