import Link from "next/link";
import { Logo } from "@/components/Brand";
import { NavLinks } from "@/components/NavLinks";

// Ivory bar with a hairline: logo on the left, the tabs on the right; on phones the
// tabs fold into a menu (a plain <details>, no JS).
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-ink/10 bg-cream/95 text-ink backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
        <Link href="/" aria-label="YALM Events — accueil" className="flex items-center">
          <Logo className="!h-10 sm:!h-12" />
        </Link>
        <NavLinks />
      </div>
    </header>
  );
}
