import type { Metadata } from "next";
import { CONTACT_EMAIL, CONTACT_PHONE, SOCIAL_LINKS, phoneHref } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Maintenance — YALM Events",
  robots: { index: false },
};

// Shown to visitors on every public page while src/proxy.ts has MAINTENANCE on.
export default function MaintenancePage() {
  return (
    <main className="flex min-h-svh flex-1 flex-col items-center justify-center bg-bordeaux-rich px-6 py-16 text-center text-cream">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo-cream.png" alt="YALM Events" width={1200} height={668} className="h-auto w-40 sm:w-48" />
      <h1 className="mt-10 font-serif text-[clamp(1.6rem,4vw,2.4rem)] uppercase tracking-[0.06em]">Site en maintenance</h1>
      <p className="mx-auto mt-5 max-w-md leading-relaxed text-cream/80">
        Nous améliorons notre site et revenons très vite. En attendant, nous restons joignables pour préparer votre
        événement.
      </p>
      <div className="mt-9 flex flex-col items-center gap-2 text-sm">
        <a href={phoneHref(CONTACT_PHONE)} className="hover:underline">
          {CONTACT_PHONE}
        </a>
        <a href={`mailto:${CONTACT_EMAIL}`} className="hover:underline">
          {CONTACT_EMAIL}
        </a>
      </div>
      <div className="mt-7 flex gap-5 label-caps text-cream/75">
        {SOCIAL_LINKS.map((s) => (
          <a key={s.name} href={s.url} target="_blank" rel="noreferrer" className="hover:text-cream">
            {s.name}
          </a>
        ))}
      </div>
    </main>
  );
}
