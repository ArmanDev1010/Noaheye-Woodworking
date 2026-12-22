import Link from "next/link";
import { PiArrowUpRight } from "react-icons/pi";
import Logo from "@/components/UI/Logo";
import { countNew } from "@/lib/lead-store";
import SignOut from "./SignOut";

// The admin's bar and page: the logo, the sections (Home: what can be
// changed, app/admin/page.js; Leads with how many are new), the site,
// signing out. On a phone the sections are a second row under the bar.
const SECTIONS = [
  { id: "home", href: "/admin", label: "Home" },
  { id: "leads", href: "/admin/leads", label: "Leads" },
  { id: "projects", href: "/admin/projects", label: "Projects" },
  { id: "prices", href: "/admin/prices", label: "Prices" },
  { id: "shop", href: "/admin/shop", label: "Shop" },
];

function Sections({ active, fresh, className }) {
  return (
    <nav className={className} aria-label="Admin">
      {SECTIONS.map((s) => (
        <Link
          key={s.id}
          href={s.href}
          aria-current={s.id === active ? "page" : undefined}
          className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 font-display text-[14px] font-semibold transition-colors ${s.id === active ? "bg-cream/[0.12] text-cream" : "text-cream/70 hover:text-cream"}`}
        >
          {s.label}
          {s.id === "leads" && fresh > 0 && (
            <span className="grid h-5 min-w-5 place-items-center rounded-full bg-oak px-1.5 text-[11.5px] font-bold tabular-nums text-ink" aria-label={`${fresh} new`}>
              {fresh}
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
}

export default async function AdminShell({ active, children }) {
  // how many leads are new, for the bar (none if they can't be read)
  const fresh = await countNew().catch(() => 0);
  return (
    <>
      <header className="sticky top-0 z-30 bg-bark text-cream">
        <div className="mx-auto flex h-14 max-w-[1280px] items-center gap-3 px-3 700:h-16 700:px-6">
          <Link href="/admin" className="flex shrink-0 items-center rounded-full py-1 pl-1 pr-2" aria-label="Noaheye admin">
            <Logo className="h-[24px] w-auto 700:h-[28px]" />
          </Link>
          <span className="pointer-events-none shrink-0 border-l border-cream/20 pl-3 font-display text-[11px] font-semibold uppercase tracking-[0.22em] text-oak">
            Admin
          </span>
          <Sections active={active} fresh={fresh} className="ml-3 hidden items-center gap-1 700:flex" />
          <div className="ml-auto flex items-center gap-1">
            <Link
              href="/"
              target="_blank"
              className="hidden items-center gap-1.5 rounded-full px-3.5 py-2 font-display text-[13.5px] font-semibold text-cream/75 transition-colors hover:bg-cream/[0.08] hover:text-cream 550:flex"
            >
              View site
              <PiArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <SignOut />
          </div>
        </div>
        <Sections active={active} fresh={fresh} className="flex items-center gap-1 overflow-x-auto px-2 pb-2 700:hidden" />
      </header>
      <main className="mx-auto max-w-[1280px] px-4 pb-36 pt-7 700:px-6 700:pt-10 1080:pb-20">{children}</main>
    </>
  );
}
