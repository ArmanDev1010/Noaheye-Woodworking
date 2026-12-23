"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PiArmchair, PiClipboardText, PiCube, PiMagnifyingGlass, PiPaperclip, PiPencilRuler, PiPhone } from "react-icons/pi";
import { digitsOf, formatPhone } from "@/lib/fields";
import { STATUSES } from "@/lib/lead-fields";
import { StatusPill, fileUrl, whatOf, whenShort } from "./leadBits";

// The leads (Tigran's email, point 14; the user, 12-11: "when submitting a
// request those leads would appear in the admin panel"): every request from
// the website, newest first, by where it stands (?status=), found by name,
// phone or city. A row opens the lead; its phone button calls them.
export default function LeadsList({ rows, store, problem, initialStatus }) {
  const [status, setStatus] = useState(STATUSES.some((s) => s.id === initialStatus) ? initialStatus : "all");
  const [query, setQuery] = useState("");

  const counts = useMemo(() => Object.fromEntries(STATUSES.map((s) => [s.id, rows.filter((r) => r.status === s.id).length])), [rows]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const qd = digitsOf(q);
    return rows.filter((r) => {
      if (status !== "all" && r.status !== status) return false;
      if (!q) return true;
      return (
        (r.name || "").toLowerCase().includes(q) ||
        (r.city || "").toLowerCase().includes(q) ||
        (qd.length >= 3 && (r.phone || "").includes(qd))
      );
    });
  }, [rows, status, query]);

  const pick = (id) => {
    setStatus(id);
    const url = new URL(window.location.href);
    if (id === "all") url.searchParams.delete("status");
    else url.searchParams.set("status", id);
    window.history.replaceState(window.history.state, "", url);
  };

  return (
    <>
      <header>
        <h1 className="font-display text-[30px] font-bold leading-tight text-ink 700:text-[36px]">Leads</h1>
        <p className="mt-2 max-w-[44em] text-[16px] leading-relaxed text-muted">
          Every request from the website, newest first. Open one to call them, see their design and files, and mark where it stands.
        </p>
        {store === "none" && (
          <Banner className="mt-4">
            No database is connected on this server, so requests aren&apos;t kept here yet: they only come by email. Connect one in the hosting
            dashboard and redeploy.
          </Banner>
        )}
        {problem && <Banner className="mt-4">{problem}</Banner>}
      </header>

      <div className="mt-7 flex flex-col gap-3 900:flex-row 900:items-center 900:justify-between">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 700:mx-0 700:flex-wrap 700:px-0 700:pb-0" role="group" aria-label="Show leads">
          <Chip on={status === "all"} onClick={() => pick("all")} label="All" count={rows.length} />
          {STATUSES.map((s) => (
            <Chip key={s.id} on={status === s.id} onClick={() => pick(s.id)} label={s.label} count={counts[s.id]} dot={s.dot} />
          ))}
        </div>
        <label className="relative block 900:w-[300px]">
          <span className="sr-only">Search the leads</span>
          <PiMagnifyingGlass className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Name, phone or city"
            className="block w-full rounded-full border border-line bg-white py-2.5 pl-10 pr-4 text-[15px] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-muted/70 focus:border-bark focus:shadow-[0_0_0_3px_rgb(75_60_48/0.15)]"
          />
        </label>
      </div>

      {shown.length > 0 ? (
        <ul className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-2.5">
          {shown.map((r) => (
            <Row key={r.id} row={r} />
          ))}
        </ul>
      ) : (
        <div className="mt-5 rounded-[20px] border border-dashed border-line bg-paper px-6 py-12 text-center">
          <p className="font-display text-[19px] font-bold text-ink">
            {!rows.length ? "No leads yet" : query.trim() ? `Nothing matches “${query.trim()}”` : `No leads marked ${STATUSES.find((s) => s.id === status)?.label.toLowerCase()}`}
          </p>
          <p className="mx-auto mt-1.5 max-w-[34em] text-[15px] leading-relaxed text-muted">
            {!rows.length
              ? "When someone sends a request on the website, from the questions or a design from the 3D planner, it shows up here."
              : "Try another search, or show all the leads."}
          </p>
        </div>
      )}
    </>
  );
}

function Chip({ on, onClick, label, count, dot }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-[14px] font-semibold transition-colors ${
        on ? "border-bark bg-bark text-cream" : "border-line bg-white text-ink hover:border-bark/40"
      }`}
    >
      {dot && <span className="h-2 w-2 rounded-full" style={{ background: dot }} aria-hidden="true" />}
      {label}
      <span className={`tabular-nums ${on ? "text-cream/70" : "text-muted"}`}>{count}</span>
    </button>
  );
}

function Row({ row }) {
  const what = whatOf(row);
  return (
    <li className="relative flex items-center gap-3 rounded-[18px] border border-line bg-paper p-2.5 transition-[border-color,box-shadow] duration-300 hover:border-bark/40 hover:shadow-[0_14px_36px_-26px_rgb(42_33_27/0.5)] 700:gap-4 700:p-3">
      <div className="relative h-[60px] w-[80px] shrink-0 overflow-hidden rounded-[12px] bg-stone 700:h-[72px] 700:w-[96px]">
        {row.design?.thumb ? (
          // a private picture from the admin's own route: nothing for next/image to do
          // eslint-disable-next-line @next/next/no-img-element
          <img src={fileUrl(row.id, row.design.thumb)} alt="" loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <span className="grid h-full w-full place-items-center text-bark/60">
            {row.order ? (
              <PiArmchair className="h-7 w-7" aria-hidden="true" />
            ) : row.custom ? (
              <PiPencilRuler className="h-7 w-7" aria-hidden="true" />
            ) : (
              <PiClipboardText className="h-7 w-7" aria-hidden="true" />
            )}
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 items-center gap-2">
          <Link
            href={`/admin/leads/${row.id}`}
            className="truncate font-display text-[16.5px] font-bold text-ink outline-none after:absolute after:inset-0 after:rounded-[18px] focus-visible:after:shadow-[0_0_0_3px_rgb(75_60_48/0.35)] 700:text-[17.5px]"
          >
            {row.name || "No name"}
          </Link>
          <StatusPill status={row.status} />
        </div>
        <p className="mt-0.5 truncate text-[14.5px] text-ink/80">
          {what}
          {row.design && (
            <span className="whitespace-nowrap">
              {what ? " · " : ""}
              <PiCube className="mb-0.5 mr-1 inline h-4 w-4 text-bark" aria-hidden="true" />
              {row.designs > 1 ? `${row.designs} designs` : `3D: ${row.design.title}`}
            </span>
          )}
        </p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2.5 text-[13.5px] text-muted">
          {row.city && <span>{row.city}</span>}
          <time dateTime={row.createdAt} suppressHydrationWarning>
            {whenShort(row.createdAt)}
          </time>
          {row.files > 0 && (
            <span className="inline-flex items-center gap-1">
              <PiPaperclip className="h-3.5 w-3.5" aria-hidden="true" />
              {row.files} {row.files === 1 ? "file" : "files"}
            </span>
          )}
        </p>
      </div>
      {row.phone && (
        <a
          href={`tel:+1${row.phone}`}
          className="relative z-10 grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line bg-white text-ink transition-colors hover:border-bark hover:bg-bark hover:text-cream"
          aria-label={`Call ${row.name}, ${formatPhone(row.phone)}`}
        >
          <PiPhone className="h-5 w-5" aria-hidden="true" />
        </a>
      )}
    </li>
  );
}

function Banner({ className = "", children }) {
  return <div className={`rounded-[14px] border border-error/30 bg-error/[0.07] px-4 py-3 text-[14.5px] leading-relaxed text-ink ${className}`}>{children}</div>;
}
