import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { HowItWorksSection } from "@/components/HowItWorksSection";
import { SiteFooter } from "@/components/Brand";

export const metadata: Metadata = { title: "Comment ça marche ? — YALM Events" };

export default function HowItWorksPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 overflow-x-clip bg-cream">
        <HowItWorksSection />
      </main>
      <SiteFooter />
    </>
  );
}
