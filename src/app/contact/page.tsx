import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/Brand";
import { CONTACT_EMAIL, CONTACT_PHONE, SOCIAL_LINKS, phoneHref } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Contact — YALM Events",
  description: "Appelez-nous, écrivez-nous ou retrouvez-nous sur les réseaux pour préparer votre événement.",
};

// One contact line: small label above, the value as a link.
function Line({ label, href, value, external = false }: { label: string; href: string; value: string; external?: boolean }) {
  return (
    <div className="border-t border-bordeaux/15 py-6">
      <p className="label-caps text-bordeaux/50">{label}</p>
      <a
        href={href}
        {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
        className="mt-2 inline-block break-all text-xl text-bordeaux underline-offset-4 hover:underline sm:text-2xl"
      >
        {value}
      </a>
    </div>
  );
}

export default function ContactPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-cream text-bordeaux">
        <div className="mx-auto max-w-xl px-5 py-16 text-center sm:py-24">
          <p className="label-caps text-bordeaux/55">Contact</p>
          <h1 className="mt-4 text-3xl sm:text-4xl">Parlons de votre événement</h1>
          <p className="mx-auto mt-5 max-w-md leading-relaxed text-bordeaux/70">
            Une date, une envie, une question ? Appelez-nous ou écrivez-nous, nous vous répondons rapidement.
          </p>

          <div className="mt-12 border-b border-bordeaux/15">
            <Line label="Téléphone" href={phoneHref(CONTACT_PHONE)} value={CONTACT_PHONE} />
            <Line label="Email" href={`mailto:${CONTACT_EMAIL}`} value={CONTACT_EMAIL} />
            <div className="border-t border-bordeaux/15 py-6">
              <p className="label-caps text-bordeaux/50">Réseaux · @yalm.events</p>
              <div className="mt-3 flex justify-center gap-6">
                {SOCIAL_LINKS.map((s) => (
                  <a
                    key={s.name}
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-lg underline-offset-4 hover:underline"
                  >
                    {s.name}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
