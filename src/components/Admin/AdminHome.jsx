import Image from "next/image";
import Link from "next/link";
import { HiArrowUpRight } from "react-icons/hi2";
import { PiCheckCircle, PiEyeSlash, PiInfo, PiTag, PiTray } from "react-icons/pi";
import { STATUSES } from "@/lib/lead-fields";

// The admin's first page (12-11, the user: "a main page where you could see
// the different things we could go and change. Nothing crazy"): a card for
// each part of the website he can change, with what it holds now and when
// it was last saved; first, the leads (point 14, 12-11): how many stand
// where, the latest. Facts come from the page (app/admin/page.js); a card
// still opens its part when they couldn't be read.

const when = (iso) =>
  new Date(iso).toLocaleString("en-US", {
    timeZone: "America/Los_Angeles",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

export default function AdminHome({ leads, projects, prices, shop, store, problem }) {
  return (
    <>
      <header>
        <h1 className="font-display text-[30px] font-bold leading-tight text-ink 700:text-[36px]">What would you like to change?</h1>
        <p className="mt-2 max-w-[40em] text-[16px] leading-relaxed text-muted">Pick a part of the website. What you save there shows on the website right away.</p>
        {store === "none" && (
          <Banner className="mt-4">
            No database is connected on this server, so nothing can be saved here yet. Connect one in the hosting dashboard and redeploy.
          </Banner>
        )}
        {problem && <Banner className="mt-4">{problem}</Banner>}
      </header>

      <div className="mt-7 grid gap-4 700:mt-9 900:grid-cols-2 900:gap-5">
        <Card
          className="900:col-span-2"
          href="/admin/leads"
          title="Leads"
          line="Every request from the website: who they are, their answers, their 3D design and files. Mark where each one stands."
          top={<Statuses counts={leads?.counts} />}
          facts={leads?.latest && [{ icon: PiTray, text: `Latest: ${leads.latest.name}, ${when(leads.latest.at)}` }]}
          foot={leads ? (leads.total ? `${leads.total} in all` : "No requests yet") : "The requests from the website"}
        />
        <Card
          href="/admin/projects"
          title="Projects"
          line="The jobs on your Projects page: their photos, names and stories, and which ones show."
          top={<Covers list={projects?.covers ?? []} />}
          facts={
            projects && [
              { icon: PiCheckCircle, text: `${projects.shown} on the website` },
              projects.hidden > 0 && { icon: PiEyeSlash, text: `${projects.hidden} hidden` },
              projects.toCheck > 0 && { icon: PiInfo, text: `${projects.toCheck} with details to check` },
            ]
          }
          saved={projects?.savedAt}
          unsaved="Not changed yet: the projects the website started with"
        />
        <Card
          href="/admin/prices"
          title="Prices"
          line="What the 3D planner's estimate is made of: materials, hardware, labor and installation. Customers only see the price range."
          top={<Range range={prices?.sample} />}
          facts={prices && [{ icon: PiCheckCircle, text: `${prices.materials} materials offered` }]}
          saved={prices?.savedAt}
          unsaved="Not changed yet: our starting estimates, not your prices"
        />
        <Card
          className="900:col-span-2"
          href="/admin/shop"
          title="Shop"
          line="The pieces in your shop: add your own, with their photos, sizes, colors and prices, and choose which ones show."
          top={<Pieces list={shop?.pieces ?? []} />}
          facts={
            shop && [
              { icon: PiCheckCircle, text: `${shop.offered} of ${shop.pieces.length} pieces shown` },
              shop.from && { icon: PiTag, text: `From ${shop.from}` },
            ]
          }
          saved={shop?.savedAt}
          unsaved="Not changed yet: our starting pieces and prices, not yours"
        />
      </div>
    </>
  );
}

function Card({ href, title, line, top, facts, saved, unsaved, foot, className = "" }) {
  const list = (facts || []).filter(Boolean);
  return (
    <Link
      href={href}
      className={`group flex flex-col overflow-hidden rounded-[20px] border border-line bg-paper outline-none transition-[border-color,box-shadow] duration-300 hover:border-bark/40 hover:shadow-[0_18px_44px_-28px_rgb(42_33_27/0.45)] focus-visible:border-bark focus-visible:shadow-[0_0_0_4px_rgb(75_60_48/0.15)] ${className}`}
    >
      {top}
      <div className="flex flex-1 flex-col px-5 pb-5 pt-5 700:px-6 700:pb-6">
        <div className="flex items-start gap-4">
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-[22px] font-bold leading-tight text-ink 700:text-[24px]">{title}</h2>
            <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{line}</p>
          </div>
          <span
            aria-hidden="true"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-stone text-ink transition-[background-color,color,rotate] duration-500 ease-[var(--ease-out-soft)] group-hover:rotate-45 group-hover:bg-bark group-hover:text-cream group-focus-visible:rotate-45 group-focus-visible:bg-bark group-focus-visible:text-cream"
          >
            <HiArrowUpRight className="h-[18px] w-[18px]" />
          </span>
        </div>
        <div className="mt-auto pt-5">
          <div className="border-t border-line pt-4 text-[14px] text-ink">
            {list.length > 0 && (
              <ul className="flex flex-wrap gap-x-5 gap-y-1.5">
                {list.map((f) => (
                  <li key={f.text} className="flex items-center gap-1.5">
                    <f.icon className="h-[17px] w-[17px] text-bark" aria-hidden="true" />
                    {f.text}
                  </li>
                ))}
              </ul>
            )}
            <p className={`text-muted ${list.length ? "mt-2" : ""}`}>{foot ?? (saved ? `Last saved ${when(saved)}` : unsaved)}</p>
          </div>
        </div>
      </div>
    </Link>
  );
}

// how many leads stand where, the new ones first
function Statuses({ counts }) {
  return (
    <div className="grid h-[140px] grid-cols-4 gap-px bg-line 700:h-[132px]">
      {STATUSES.map((s, i) => (
        <div key={s.id} className={`flex flex-col justify-center px-3 550:px-5 700:px-6 ${i === 0 ? "bg-bark text-cream" : "bg-stone text-ink"}`}>
          <p className={`flex items-center gap-1.5 text-[13px] font-semibold 550:text-[14px] ${i === 0 ? "text-cream/80" : "text-muted"}`}>
            <span className="h-2 w-2 rounded-full" style={{ background: s.dot }} aria-hidden="true" />
            {s.label}
          </p>
          <p className="mt-1 font-display text-[30px] font-light tabular-nums leading-none 700:text-[40px]">{counts ? counts[s.id] : "–"}</p>
        </div>
      ))}
    </div>
  );
}

// the first jobs' covers, in the website's order
function Covers({ list }) {
  if (!list.length) return <div className="h-[140px] bg-sand 700:h-[168px]" />;
  return (
    <div className="grid h-[140px] grid-cols-3 gap-px bg-line 400:grid-cols-4 700:h-[168px]">
      {list.slice(0, 4).map((c, i) => (
        <div key={c.src + i} className={`relative overflow-hidden bg-sand ${i === 3 ? "max-400:hidden" : ""}`}>
          <Image src={c.src} alt="" fill sizes="(min-width: 900px) 160px, 25vw" className="object-cover" />
        </div>
      ))}
    </div>
  );
}

// the shop's pieces, as their cards show them (one hidden, faded)
function Pieces({ list }) {
  if (!list.length) return <div className="h-[140px] bg-[#eadcc6] 700:h-[168px]" />;
  return (
    <div className="grid h-[140px] grid-cols-3 gap-px bg-line 550:grid-cols-5 700:h-[168px]">
      {list.map((p, i) => (
        <div key={p.id} className={`relative overflow-hidden bg-[#eadcc6] ${i > 2 ? "max-550:hidden" : ""} ${i > 4 ? "hidden" : ""}`}>
          {p.photo && <Image src={p.photo} alt="" fill sizes="(min-width: 900px) 260px, 33vw" className={`object-cover ${p.on ? "" : "opacity-40 grayscale"}`} />}
        </div>
      ))}
    </div>
  );
}

// what the sample kitchen comes to with the saved prices, as a customer sees it
function Range({ range }) {
  return (
    <div className="flex h-[140px] flex-col justify-center bg-bark px-5 text-cream 700:h-[168px] 700:px-6">
      {range ? (
        <>
          <p className="text-[14px] text-cream/70">{range.title}, as the planner shows it</p>
          <p className="mt-1 font-display text-[30px] font-light tabular-nums leading-tight tracking-[-0.01em] 700:text-[36px]">
            {range.low} – {range.high}
          </p>
          <p className="mt-1 text-[13.5px] text-cream/60">{range.with}</p>
        </>
      ) : (
        <p className="text-[15px] text-cream/70">The planner&apos;s price list</p>
      )}
    </div>
  );
}

function Banner({ className = "", children }) {
  return <div className={`rounded-[14px] border border-error/30 bg-error/[0.07] px-4 py-3 text-[14.5px] leading-relaxed text-ink ${className}`}>{children}</div>;
}
