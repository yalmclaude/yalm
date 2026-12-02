"use client";

import { usePathname } from "next/navigation";

export const NAV_LINKS = [
  { href: "/prestations", label: "Prestations" },
  { href: "/formules", label: "Formules" },
  { href: "/comment-ca-marche", label: "Comment ça marche" },
  { href: "/contact", label: "Contact" },
];

// Header tabs; the current page's tab is underlined. Plain links (full page loads) so the
// phone menu always closes after a choice.
export function NavLinks() {
  const pathname = usePathname() ?? "/";
  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <nav className="hidden items-center gap-9 label-caps md:flex">
        {NAV_LINKS.map((l) => (
          <a key={l.href} href={l.href} aria-current={isCurrent(l.href) ? "page" : undefined} className="nav-link">
            {l.label}
          </a>
        ))}
        <a href="/coffret" className="btn btn-primary !px-5 !py-3">
          Mon coffret
        </a>
      </nav>
      <details className="relative md:hidden">
        <summary className="cursor-pointer list-none label-caps [&::-webkit-details-marker]:hidden" aria-label="Menu">
          Menu
        </summary>
        <nav className="absolute right-0 mt-5 flex w-64 flex-col border border-ink/10 bg-cream py-2 shadow-[0_24px_50px_-24px_rgba(27,22,22,0.35)]">
          {[...NAV_LINKS, { href: "/coffret", label: "Mon coffret" }].map((l) => (
            <a
              key={l.href}
              href={l.href}
              aria-current={isCurrent(l.href) ? "page" : undefined}
              className="px-6 py-3 font-serif text-2xl hover:bg-ink/5 aria-[current=page]:italic aria-[current=page]:text-bordeaux"
            >
              {l.label}
            </a>
          ))}
        </nav>
      </details>
    </>
  );
}
