import Link from "next/link";
import type { ReactNode } from "react";
import { CONTACT_EMAIL, CONTACT_PHONE, SOCIAL_LINKS, phoneHref } from "@/lib/contact";

/* Shared editorial pieces: hairline ornament, section titles, social links, wordmark and
   footer. */

// A short hairline with a small diamond in its middle.
export function Ornament({ tone = "dark", className = "" }: { tone?: "dark" | "light"; className?: string }) {
  const color = tone === "light" ? "text-cream/60" : "text-taupe";
  return (
    <span aria-hidden className={`mx-auto flex w-32 items-center gap-3 ${color} ${className}`}>
      <span className="h-px flex-1 bg-current" />
      <span className="h-1.5 w-1.5 rotate-45 bg-current" />
      <span className="h-px flex-1 bg-current" />
    </span>
  );
}

// Section heading, always centred: small spaced eyebrow, title, ornament. (`align` and
// `index` are accepted for older call sites but no longer change the look.)
export function SectionTitle({
  eyebrow,
  title,
  tone = "dark",
}: {
  eyebrow: string;
  title: string;
  tone?: "dark" | "light";
  index?: string;
  align?: "center" | "left";
}) {
  const text = tone === "light" ? "text-cream" : "text-ink";
  const muted = tone === "light" ? "text-cream/60" : "text-taupe";
  return (
    <div className="anim-in text-center">
      <p className={`label-caps ${muted}`}>{eyebrow}</p>
      <h2 className={`mt-4 font-serif text-[clamp(2.8rem,6.5vw,4.8rem)] leading-[1.02] ${text}`}>{title}</h2>
      <Ornament tone={tone} className="mt-6" />
    </div>
  );
}

// Brand logo image: bordeaux on light grounds, cream on the bordeaux footer.
export function Logo({ tone = "dark", className = "" }: { tone?: "dark" | "light"; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={tone === "light" ? "/logo-cream.png" : "/logo-tight.png"}
      alt="YALM Events"
      className={`h-auto w-auto ${className}`}
    />
  );
}

// Simple line/brand marks for the social links, drawn in currentColor.
export const SOCIAL_ICONS: Record<string, ReactNode> = {
  Instagram: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  ),
  TikTok: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M16.6 3c.4 2.2 1.8 3.7 4 3.9v3.2c-1.5 0-2.8-.4-4-1.2v6.3c0 3.4-2.7 5.8-5.9 5.8S5 18.6 5 15.3c0-3.4 2.9-6 6.4-5.6v3.3c-1.6-.4-3.1.8-3.1 2.3 0 1.3 1.1 2.4 2.4 2.4 1.4 0 2.6-1 2.6-2.8V3h3.3z" />
    </svg>
  ),
  Snapchat: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden>
      <path d="M12 3c3 0 5 2.2 5 5.1v2.4l1.6-.5c.6-.2 1 .5.5.9l-1.8 1.2c.4 1.6 1.7 2.9 3.2 3.4-.3.6-1.2.9-2.3 1-.2.4-.2 1-.5 1.2-.8 0-1.6-.3-2.6.1-.9.4-1.6 1.2-3.1 1.2s-2.2-.8-3.1-1.2c-1-.4-1.8-.1-2.6-.1-.3-.2-.3-.8-.5-1.2-1.1-.1-2-.4-2.3-1 1.5-.5 2.8-1.8 3.2-3.4l-1.8-1.2c-.5-.4-.1-1.1.5-.9l1.6.5V8.1C7 5.2 9 3 12 3z" />
    </svg>
  ),
};


// Social links as small square outlined icons, shared by the footer and the contact page.
export function SocialLinks({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {SOCIAL_LINKS.map((s) => (
        <a
          key={s.name}
          href={s.url}
          target="_blank"
          rel="noreferrer"
          aria-label={`${s.name} — yalm.events`}
          title={`${s.name} — yalm.events`}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-current/30 transition-colors hover:border-current"
        >
          {SOCIAL_ICONS[s.name]}
        </a>
      ))}
    </div>
  );
}

const FOOTER_LINKS = [
  { href: "/prestations", label: "Prestations" },
  { href: "/formules", label: "Formules" },
  { href: "/comment-ca-marche", label: "Comment ça marche" },
  { href: "/contact", label: "Contact" },
  { href: "/coffret", label: "Mon coffret" },
];

// Footer: bordeaux ground, three columns (logo and line, pages, contact and socials),
// then the legal line.
export function SiteFooter() {
  return (
    <footer className="bg-ink text-cream">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 sm:grid-cols-3 sm:px-8 sm:py-20">
        <div>
          <Link href="/">
            <Logo tone="light" className="!w-32" />
          </Link>
          <p className="mt-5 max-w-[16rem] font-serif text-xl leading-snug text-cream/85">
            Créons ensemble vos moments inoubliables.
          </p>
        </div>
        <div>
          <p className="label-caps text-cream/50">Le site</p>
          <ul className="mt-5 space-y-2.5 text-sm">
            {FOOTER_LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="text-cream/80 hover:text-cream">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="label-caps text-cream/50">Nous joindre</p>
          <div className="mt-5 flex flex-col gap-2.5 text-sm">
            <a href={phoneHref(CONTACT_PHONE)} className="text-cream/80 hover:text-cream">
              {CONTACT_PHONE}
            </a>
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-cream/80 hover:text-cream">
              {CONTACT_EMAIL}
            </a>
          </div>
          <SocialLinks className="mt-6" />
        </div>
      </div>
      <div className="border-t border-cream/15">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-5 py-5 text-xs text-cream/50 sm:flex-row sm:justify-between sm:px-8">
          <p>
            © {new Date().getFullYear()} YALM Events ·{" "}
            <a href="/mentions-legales" className="hover:text-cream">
              Mentions légales
            </a>{" "}
            ·{" "}
            <a href="/cgv" className="hover:text-cream">
              CGV
            </a>
          </p>
          <p>Site réalisé par Dololka Agency</p>
        </div>
      </div>
    </footer>
  );
}
