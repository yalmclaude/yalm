import Link from "next/link";
import type { ReactNode } from "react";
import { CONTACT_EMAIL, CONTACT_PHONE, SOCIAL_LINKS, phoneHref } from "@/lib/contact";

/* Shared editorial pieces: hairline ornament, section titles, social links, wordmark and
   footer. */

export function Ornament({ tone = "dark", className = "" }: { tone?: "dark" | "light"; className?: string }) {
  const color = tone === "light" ? "bg-cream/40" : "bg-ink/25";
  return <span aria-hidden className={`mx-auto block h-px w-16 ${color} ${className}`} />;
}

// Section heading: a small "N° 01 — Eyebrow" line over a large Bodoni title.
// `align="left"` (default for pages) puts a hairline rule under the label row.
export function SectionTitle({
  eyebrow,
  title,
  tone = "dark",
  index,
  align = "center",
}: {
  eyebrow: string;
  title: string;
  tone?: "dark" | "light";
  index?: string;
  align?: "center" | "left";
}) {
  const text = tone === "light" ? "text-cream" : "text-ink";
  const muted = tone === "light" ? "text-cream/60" : "text-ink/55";
  const rule = tone === "light" ? "bg-cream/25" : "bg-ink/15";

  if (align === "left") {
    return (
      <div className={text}>
        <div className={`flex items-center gap-4 label-caps ${muted}`}>
          {index && <span>N° {index}</span>}
          <span>{eyebrow}</span>
          <span className={`h-px flex-1 ${rule}`} />
        </div>
        <h2 className="mt-6 font-serif text-[clamp(2.8rem,7vw,5.5rem)] leading-[0.95] tracking-[-0.02em]">{title}</h2>
      </div>
    );
  }

  return (
    <div className="text-center">
      <p className={`label-caps ${muted}`}>{eyebrow}</p>
      <h2 className={`mt-3 font-serif text-5xl leading-tight tracking-[-0.02em] sm:text-6xl ${text}`}>{title}</h2>
      <Ornament tone={tone} className="mt-5" />
    </div>
  );
}

// Typographic wordmark: YALM in Bodoni with a small spaced EVENTS.
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-baseline gap-2 leading-none ${className}`}>
      <span className="font-serif text-[1.9em] tracking-[0.12em]">YALM</span>
      <span className="label-caps !text-[0.55em] !tracking-[0.4em] opacity-70">Events</span>
    </span>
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
          className="flex h-10 w-10 items-center justify-center border border-current/30 transition-colors hover:border-current"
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

// Footer: ink ground, large wordmark, three columns (pages, contact, socials), legal line.
export function SiteFooter() {
  return (
    <footer className="bg-ink text-cream">
      <div className="mx-auto max-w-7xl px-5 pt-16 sm:px-8 sm:pt-20">
        <Link href="/" className="inline-block text-[clamp(1.6rem,4vw,2.6rem)]">
          <Wordmark />
        </Link>
        <div className="mt-12 grid gap-10 border-t border-cream/15 pt-10 sm:grid-cols-3">
          <div>
            <p className="label-caps text-cream/50">Le site</p>
            <ul className="mt-4 space-y-2 text-sm">
              {FOOTER_LINKS.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="text-cream/85 hover:text-cream">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="label-caps text-cream/50">Contact</p>
            <div className="mt-4 flex flex-col gap-2 text-sm">
              <a href={phoneHref(CONTACT_PHONE)} className="text-cream/85 hover:text-cream">
                {CONTACT_PHONE}
              </a>
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-cream/85 hover:text-cream">
                {CONTACT_EMAIL}
              </a>
            </div>
          </div>
          <div>
            <p className="label-caps text-cream/50">Nous suivre</p>
            <SocialLinks className="mt-4" />
          </div>
        </div>
      </div>
      <div className="mx-auto mt-14 max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col gap-1 border-t border-cream/15 py-5 text-xs text-cream/50 sm:flex-row sm:justify-between">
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
