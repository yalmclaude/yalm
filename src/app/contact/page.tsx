import Link from "next/link";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SOCIAL_ICONS, SiteFooter } from "@/components/Brand";
import { CONTACT_EMAIL, CONTACT_PHONE, SOCIAL_LINKS, phoneHref } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Contact — YALM Events",
  description: "Appelez-nous, écrivez-nous ou retrouvez-nous sur les réseaux pour préparer votre événement.",
};

const lineIcon = {
  width: 22,
  height: 22,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

const PhoneIcon = (
  <svg {...lineIcon}>
    <path d="M13.8 16.6a1 1 0 0 0 1.2-.3l.4-.5A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.5.4a1 1 0 0 0-.3 1.2 14 14 0 0 0 6.4 6.4" />
  </svg>
);

const MailIcon = (
  <svg {...lineIcon}>
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="m22 7-9 5.7a2 2 0 0 1-2 0L2 7" />
  </svg>
);

// One contact channel: icon, label, value; the whole card is the link.
function ContactCard({
  href,
  icon,
  label,
  value,
  external = false,
}: {
  href: string;
  icon: ReactNode;
  label: string;
  value: string;
  external?: boolean;
}) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      className="group flex items-center gap-5 rounded-full border border-ink/10 bg-cream-light py-3 pl-3 pr-6 transition-colors hover:border-ink/40"
    >
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-ink text-cream">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block label-caps text-taupe">{label}</span>
        <span className="mt-0.5 block truncate text-[0.95rem] text-ink">{value}</span>
      </span>
      <span className="text-ink/40 transition-colors group-hover:text-ink" aria-hidden>
        →
      </span>
    </a>
  );
}

export default function ContactPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-cream text-ink">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-2 lg:gap-20">
          {/* Arch photo */}
          <div className="anim-photo arch mx-auto aspect-[3/4] w-full max-w-sm bg-beige-dark lg:max-w-none">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/galerie/miroir-photobooth-deco.webp"
              alt="Miroir photobooth décoré d'un voile bordeaux"
              className="h-full w-full object-cover"
            />
          </div>

          {/* Title and contact channels */}
          <div style={{ "--d": "0.2s" } as React.CSSProperties} className="anim-in min-w-0">
            <p className="label-caps text-taupe">Contact</p>
            <h1 className="mt-4 text-[clamp(2.8rem,6vw,4.6rem)] leading-[1.02]">Parlons de votre événement</h1>
            <p className="mt-5 max-w-md leading-relaxed text-ink/75">
              Une date, une idée, une question ? Appelez-nous ou écrivez-nous : nous vous répondons rapidement avec
              une proposition sur mesure.
            </p>

            <div className="mt-9 flex flex-col gap-3">
              <ContactCard href={phoneHref(CONTACT_PHONE)} icon={PhoneIcon} label="Téléphone" value={CONTACT_PHONE} />
              <ContactCard href={`mailto:${CONTACT_EMAIL}`} icon={MailIcon} label="Email" value={CONTACT_EMAIL} />
              {SOCIAL_LINKS.map((s) => (
                <ContactCard
                  key={s.name}
                  href={s.url}
                  icon={SOCIAL_ICONS[s.name]}
                  label={s.name}
                  value="@yalm.events"
                  external
                />
              ))}
            </div>

            <p className="mt-8 text-sm text-ink/65">
              Un acompte est requis pour bloquer votre date, les disponibilités sont limitées.{" "}
              <Link href="/formules" className="text-ink underline underline-offset-4">
                Voir nos formules
              </Link>
            </p>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
