"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { PiArrowCounterClockwise, PiArrowUpRight, PiCheckBold, PiCheckCircle } from "react-icons/pi";
import { DoorIcon, SWATCH } from "@/components/Shop/shopBits";
import { SHOP_FINISHES, SHOP_PIECES, SHOP_STYLES } from "@/data/shop";
import { checkShop, dollars, fromPrice, priceOf } from "@/lib/shop/fields";

// The shop's prices (app/admin/shop, 12-22): each piece's price in each of
// its sizes (in painted white with flat doors), whether it's offered, and
// what each finish and door style adds, in percent. A piece tried beside
// it shows the price a customer would see, with these and with the saved
// ones. Saving checks it all (lib/shop/fields, here and on the server); the
// shop's pages use it from then on, and every save is kept as a version.

// the list as typed: numbers as strings, so "1,2" can be typed and fixed
const toDraft = (s) => ({
  pieces: Object.fromEntries(
    SHOP_PIECES.map((p) => [p.slug, { on: s.pieces[p.slug]?.on !== false, prices: Object.fromEntries(p.sizes.map((z) => [z.w, String(s.pieces[p.slug]?.prices[z.w] ?? "")])) }]),
  ),
  finishes: Object.fromEntries(SHOP_FINISHES.map((f) => [f.slug, String(s.finishes[f.slug] ?? 0)])),
  styles: Object.fromEntries(SHOP_STYLES.map((t) => [t.slug, String(s.styles[t.slug] ?? 0)])),
});
const plain = (d) => JSON.stringify(d, (k, v) => (typeof v === "string" ? (v.trim() !== "" && Number.isFinite(Number(v)) ? Number(v) : v.trim()) : v));
const num = (v) => (String(v).trim() === "" ? NaN : Number(v));

// Tigran's in Los Angeles; the server and the browser agree on it
const when = (iso) =>
  new Date(iso).toLocaleString("en-US", {
    timeZone: "America/Los_Angeles",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

const CARD = "rounded-[20px] border border-line bg-paper";
const SELECT =
  "select-arrow block h-11 w-full appearance-none rounded-[12px] border border-line bg-white pl-3 pr-9 text-[15px] text-ink outline-none focus:border-bark focus:shadow-[0_0_0_3px_rgb(75_60_48/0.15)]";

export default function ShopEditor({ initial, savedAt, starting, versions: firstVersions, store, problem }) {
  const [saved, setSaved] = useState({ shop: initial, savedAt });
  const [draft, setDraft] = useState(() => toDraft(initial));
  const [touched, setTouched] = useState(() => new Set());
  const [tried, setTried] = useState(false);
  const [serverErrors, setServerErrors] = useState({});
  const [note, setNote] = useState(null);
  const [busy, setBusy] = useState(false);
  const [versions, setVersions] = useState(firstVersions);
  const [trial, setTrial] = useState(() => {
    const p = SHOP_PIECES[0];
    return { piece: p.slug, size: p.start, finish: "walnut", style: "shaker" };
  });

  const checked = useMemo(() => checkShop(draft, saved.shop), [draft, saved.shop]);
  const errors = useMemo(() => ({ ...checked.errors, ...serverErrors }), [checked.errors, serverErrors]);
  const errorAt = (path) => (tried || touched.has(path) ? errors[path] : undefined);
  const dirty = useMemo(() => plain(draft) !== plain(toDraft(saved.shop)), [draft, saved.shop]);
  const canSave = store !== "none";
  const now = checked.shop; // as typed (a typo counts as the saved price)

  // leaving with changes not saved: the browser asks first
  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const edit = (path, fn) => {
    setDraft(fn);
    setTouched((t) => new Set(t).add(path));
    setServerErrors({});
    setNote(null);
  };
  const setPrice = (slug, w, v) => edit(`${slug}.${w}`, (d) => ({ ...d, pieces: { ...d.pieces, [slug]: { ...d.pieces[slug], prices: { ...d.pieces[slug].prices, [w]: v } } } }));
  const toggle = (slug) => edit(slug, (d) => ({ ...d, pieces: { ...d.pieces, [slug]: { ...d.pieces[slug], on: !d.pieces[slug].on } } }));
  const setPct = (key, slug, v) => edit(`${key === "finishes" ? "finish" : "style"}.${slug}`, (d) => ({ ...d, [key]: { ...d[key], [slug]: v } }));

  const reset = (next, message) => {
    setDraft(toDraft(next));
    setTouched(new Set());
    setTried(false);
    setServerErrors({});
    setNote(message);
  };

  const save = async () => {
    setTried(true);
    if (Object.keys(checked.errors).length) {
      setNote({ tone: "error", text: "Some prices need fixing first: they're marked in red." });
      const first = [...document.querySelectorAll("[data-path]")].find((e) => checked.errors[e.dataset.path]);
      first?.scrollIntoView({ block: "center", behavior: "smooth" });
      first?.focus({ preventScroll: true });
      return;
    }
    setBusy(true);
    setNote(null);
    try {
      const res = await fetch("/api/admin/shop", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shop: draft }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.errors) setServerErrors(data.errors);
        throw Object.assign(new Error(data.error || "The prices couldn't be saved. Try again."), { signIn: res.status === 401 });
      }
      setSaved({ shop: data.shop, savedAt: data.savedAt });
      setVersions(data.versions ?? []);
      reset(data.shop, { tone: "ok", text: "Saved. The shop shows these prices now." });
    } catch (error) {
      setNote({ tone: "error", text: error.message, signIn: error.signIn });
    } finally {
      setBusy(false);
    }
  };

  const load = async (v) => {
    setNote(null);
    try {
      const res = await fetch(`/api/admin/shop?version=${v.id}`, { cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw Object.assign(new Error(data.error || "That version couldn't be loaded."), { signIn: res.status === 401 });
      reset(data.shop, { tone: "info", text: `Loaded the prices saved ${when(v.savedAt)}. Check them, then save to use them again.` });
    } catch (error) {
      setNote({ tone: "error", text: error.message, signIn: error.signIn });
    }
  };

  // the piece tried: its price as a customer would see it
  const tp = SHOP_PIECES.find((p) => p.slug === trial.piece);
  const tryNow = priceOf(now, trial.piece, trial.size, trial.finish, trial.style);
  const tryWas = priceOf(saved.shop, trial.piece, trial.size, trial.finish, trial.style);
  const tryLine = `${tp.name}, ${trial.size} in · ${SHOP_FINISHES.find((f) => f.slug === trial.finish)?.title} · ${SHOP_STYLES.find((s) => s.slug === trial.style)?.title}`;

  return (
    <div className="1080:grid 1080:grid-cols-[minmax(0,1fr)_340px] 1080:items-start 1080:gap-10 1280:grid-cols-[minmax(0,1fr)_360px]">
      <div className="min-w-0">
        <header>
          <h1 className="font-display text-[30px] font-bold leading-tight text-ink 700:text-[36px]">Shop prices</h1>
          <p className="mt-2 max-w-[44em] text-[16px] leading-relaxed text-muted">
            The prices on the website&apos;s shop, as customers see them. Each piece has a price for each of its sizes in painted white with flat
            doors; the finish and the door style they pick add a percent to it, and the total is rounded to $10. Delivery is in the price.
          </p>
          {saved.savedAt ? (
            <p className="mt-3 flex items-center gap-1.5 text-[14px] text-muted">
              <PiCheckCircle className="h-[18px] w-[18px] text-bark" aria-hidden="true" />
              Last saved {when(saved.savedAt)}
              {store === "file" ? " (on this computer: no database is connected)" : ""}
            </p>
          ) : (
            <Banner tone="info" className="mt-4">
              <strong className="font-semibold text-ink">These are our starting prices, not yours.</strong> Change what&apos;s different and save: the
              shop shows your prices from then on.
            </Banner>
          )}
          {!canSave && (
            <Banner tone="error" className="mt-3">
              No database is connected on this server, so prices can&apos;t be saved here yet. Connect one in the hosting dashboard and redeploy.
            </Banner>
          )}
          {problem && (
            <Banner tone="error" className="mt-3">
              {problem}
            </Banner>
          )}
        </header>

        <div className="mt-7 space-y-5 700:mt-8 700:space-y-6">
          <section className={CARD} aria-labelledby="h-pieces">
            <SectionHead id="h-pieces" title="The pieces" note="A price for each size, in painted white with flat doors. A piece that's not offered leaves the shop." />
            <ul className="divide-y divide-line/70 border-t border-line/70">
              {SHOP_PIECES.map((p) => {
                const d = draft.pieces[p.slug];
                const low = fromPrice(now, p.slug);
                let high = null;
                for (const z of p.sizes)
                  for (const f of SHOP_FINISHES)
                    for (const s of SHOP_STYLES) {
                      const v = priceOf(now, p.slug, z.w, f.slug, s.slug);
                      if (v != null && (high == null || v > high)) high = v;
                    }
                return (
                  <li key={p.slug} className={`px-4 py-4 transition-colors 700:px-6 700:py-5 ${d.on ? "" : "bg-stone/60"}`}>
                    <div className="flex items-center gap-3.5">
                      <div className={`relative aspect-[4/3] w-[76px] shrink-0 overflow-hidden rounded-[10px] bg-[#eadcc6] 700:w-[92px] ${d.on ? "" : "opacity-50 grayscale"}`}>
                        <Image src={`/images/shop/${p.slug}.jpg`} alt="" fill sizes="92px" className="object-cover" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-display text-[16.5px] font-bold leading-tight text-ink 700:text-[17.5px]">{p.name}</h3>
                        <p className="mt-0.5 text-[13.5px] leading-snug text-muted">
                          {d.on && low != null ? `On the site from ${dollars(low)} to ${dollars(high)}` : "Not in the shop"}
                          {" · "}
                          <a href={`/shop/${p.slug}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 font-medium text-oak-deep underline-offset-4 hover:underline">
                            See it
                            <PiArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        </p>
                      </div>
                      <button type="button" role="switch" aria-checked={d.on} aria-label={`${p.name} offered`} onClick={() => toggle(p.slug)} className="flex min-h-[40px] shrink-0 items-center gap-2.5 text-[14px] font-medium text-ink">
                        <span className={`relative h-6 w-10 shrink-0 rounded-full transition-colors ${d.on ? "bg-bark" : "bg-sand"}`}>
                          <span className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${d.on ? "translate-x-4" : ""}`} />
                        </span>
                        <span className="max-550:hidden">{d.on ? "Offered" : "Not offered"}</span>
                      </button>
                    </div>
                    <div className="mt-3.5 grid grid-cols-2 gap-x-3 gap-y-3 550:grid-cols-4">
                      {p.sizes.map((z) => {
                        const path = `${p.slug}.${z.w}`;
                        const err = errorAt(path);
                        const was = saved.shop.pieces[p.slug]?.prices[z.w];
                        const n = num(d.prices[z.w]);
                        return (
                          <div key={z.w} className="min-w-0">
                            <label htmlFor={`p-${path}`} className="block font-display text-[12.5px] font-semibold text-ink">
                              {z.w} in wide
                            </label>
                            <div className="mt-1">
                              <Money id={`p-${path}`} path={path} value={d.prices[z.w]} invalid={Boolean(err)} onChange={(v) => setPrice(p.slug, z.w, v)} />
                            </div>
                            {err ? (
                              <p className="mt-1 text-[12.5px] font-medium text-error">{err}</p>
                            ) : Number.isFinite(n) && n !== was ? (
                              <p className="mt-1 text-[12.5px] text-oak-deep">was {dollars(was)}</p>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          <div className="grid gap-5 700:gap-6 1280:grid-cols-2">
            <section className={CARD} aria-labelledby="h-finishes">
              <SectionHead id="h-finishes" title="Finishes" note="What each adds to the piece's price. Painted white is what the prices above are for." />
              <ul className="divide-y divide-line/70 border-t border-line/70">
                {SHOP_FINISHES.map((f) => (
                  <PctRow
                    key={f.slug}
                    path={`finish.${f.slug}`}
                    label={f.title}
                    mark={<span className="h-7 w-7 shrink-0 rounded-full ring-1 ring-ink/10" style={{ background: SWATCH[f.slug] }} />}
                    value={draft.finishes[f.slug]}
                    was={saved.shop.finishes[f.slug]}
                    error={errorAt(`finish.${f.slug}`)}
                    onChange={(v) => setPct("finishes", f.slug, v)}
                  />
                ))}
              </ul>
            </section>
            <section className={CARD} aria-labelledby="h-styles">
              <SectionHead id="h-styles" title="Door styles" note="What each adds after the finish. Flat slab is what the prices above are for." />
              <ul className="divide-y divide-line/70 border-t border-line/70">
                {SHOP_STYLES.map((s) => (
                  <PctRow
                    key={s.slug}
                    path={`style.${s.slug}`}
                    label={s.title}
                    mark={<DoorIcon style={s.slug} className="h-7 w-7 shrink-0 text-bark" />}
                    value={draft.styles[s.slug]}
                    was={saved.shop.styles[s.slug]}
                    error={errorAt(`style.${s.slug}`)}
                    onChange={(v) => setPct("styles", s.slug, v)}
                  />
                ))}
              </ul>
            </section>
          </div>

          <section className={CARD} aria-labelledby="h-versions">
            <SectionHead id="h-versions" title="Saved versions" note="Every save is kept. Load one to see it on this page, then save to use it again." />
            <ul className="divide-y divide-line/70 border-t border-line/70">
              {versions.map((v, i) => (
                <li key={v.id} className="flex min-h-[60px] items-center gap-3 px-4 py-2.5 700:px-6">
                  <span className="flex-1 text-[15px] text-ink">{when(v.savedAt)}</span>
                  {i === 0 ? (
                    <InUse />
                  ) : (
                    <button type="button" onClick={() => load(v)} className="btn btn-line min-h-[40px] px-4 text-[13.5px]">
                      Load
                    </button>
                  )}
                </li>
              ))}
              <li className="flex min-h-[60px] items-center gap-3 px-4 py-2.5 700:px-6">
                <span className="flex-1 text-[15px] text-ink">
                  Our starting prices
                  <span className="block text-[13px] text-muted">The prices the shop started with</span>
                </span>
                {versions.length === 0 ? (
                  <InUse />
                ) : (
                  <button type="button" onClick={() => reset(starting, { tone: "info", text: "Loaded our starting prices. Save to use them again." })} className="btn btn-line min-h-[40px] px-4 text-[13.5px]">
                    Load
                  </button>
                )}
              </li>
            </ul>
          </section>
        </div>
      </div>

      {/* a piece to try, and Save: on a wide screen it stays in view */}
      <aside className="mt-5 700:mt-6 1080:sticky 1080:top-[88px] 1080:mt-0" aria-labelledby="h-try">
        <div className={`${CARD} p-5 700:p-6`}>
          <p className="font-display text-[11px] font-semibold uppercase tracking-[0.22em] text-oak-deep">Try one</p>
          <h2 id="h-try" className="mt-1.5 font-display text-[19px] font-bold leading-tight text-ink">
            What a customer pays
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <Pick
              label="Piece"
              value={trial.piece}
              list={SHOP_PIECES.map((p) => ({ id: p.slug, name: p.name }))}
              onChange={(piece) => setTrial((t) => ({ ...t, piece, size: SHOP_PIECES.find((p) => p.slug === piece).start }))}
              wide
            />
            <Pick label="Size" value={String(trial.size)} list={tp.sizes.map((z) => ({ id: String(z.w), name: `${z.w} in` }))} onChange={(v) => setTrial((t) => ({ ...t, size: Number(v) }))} />
            <Pick label="Doors" value={trial.style} list={SHOP_STYLES.map((s) => ({ id: s.slug, name: s.short }))} onChange={(style) => setTrial((t) => ({ ...t, style }))} />
            <Pick label="Finish" value={trial.finish} list={SHOP_FINISHES.map((f) => ({ id: f.slug, name: f.title }))} onChange={(finish) => setTrial((t) => ({ ...t, finish }))} wide />
          </div>
          <div className="mt-4 rounded-[14px] bg-stone/80 px-4 py-3.5">
            <p className="font-display text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">The shop shows</p>
            <p className="mt-1 font-display text-[25px] font-bold leading-tight tabular-nums text-ink">{tryNow == null ? "Not offered" : dollars(tryNow)}</p>
            {dirty && tryWas != null && tryNow != null && tryWas !== tryNow && (
              <p className="mt-1 text-[13.5px] text-muted">
                With the saved prices {dollars(tryWas)} <Change from={tryWas} to={tryNow} />
              </p>
            )}
            <p className="mt-1.5 text-[13px] leading-snug text-muted">{tryLine}</p>
          </div>

          <div className="mt-5 hidden border-t border-line pt-4 1080:block">
            <div className="flex flex-wrap gap-2.5">
              <button type="button" onClick={save} disabled={!dirty || busy || !canSave} className="btn btn-bark btn-sm flex-1">
                {busy ? (
                  "Saving…"
                ) : dirty ? (
                  "Save prices"
                ) : (
                  <>
                    <PiCheckBold className="h-4 w-4" aria-hidden="true" /> Saved
                  </>
                )}
              </button>
              {dirty && (
                <button type="button" onClick={() => reset(saved.shop, null)} className="btn btn-line btn-sm">
                  Discard
                </button>
              )}
            </div>
            <Note note={note} className="mt-3" />
          </div>
        </div>
      </aside>

      {/* a phone: Save, always at hand */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur 1080:hidden">
        <Note note={note} className="border-b border-line px-4 py-2.5" />
        <div className="flex items-center gap-2.5 px-4 py-3">
          <div className="min-w-0 flex-1">
            <p className="font-display text-[10.5px] font-semibold uppercase tracking-[0.18em] text-muted">{dirty ? "Not saved yet" : "Shop prices"}</p>
            <p className="truncate font-display text-[15px] font-bold text-ink">{dirty ? "Save to show them on the site" : "All saved"}</p>
          </div>
          {dirty && (
            <button type="button" onClick={() => reset(saved.shop, null)} className="grid h-11 w-11 place-items-center rounded-full border border-bark/25 text-ink" aria-label="Discard the changes">
              <PiArrowCounterClockwise className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
          <button type="button" onClick={save} disabled={!dirty || busy || !canSave} className="btn btn-bark btn-sm px-5">
            {busy ? "Saving…" : dirty ? "Save" : "Saved"}
          </button>
        </div>
      </div>
    </div>
  );
}

function SectionHead({ id, title, note }) {
  return (
    <div className="px-4 pb-4 pt-5 700:px-6 700:pt-6">
      <h2 id={id} className="font-display text-[18px] font-bold leading-tight text-ink 700:text-[19px]">
        {title}
      </h2>
      {note && <p className="mt-1 max-w-[42em] text-[14px] leading-relaxed text-muted">{note}</p>}
    </div>
  );
}

function Money({ id, path, value, invalid, onChange }) {
  return (
    <div
      className={`flex h-11 items-center rounded-[12px] border bg-white px-3 transition-[border-color,box-shadow] focus-within:border-bark focus-within:shadow-[0_0_0_3px_rgb(75_60_48/0.15)] ${invalid ? "border-error" : "border-line"}`}
    >
      <span className="pointer-events-none mr-1 text-[15px] text-muted">$</span>
      <input
        id={id}
        data-path={path}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={invalid ? "true" : undefined}
        className="h-full min-w-0 flex-1 bg-transparent text-[16px] tabular-nums text-ink outline-none"
      />
    </div>
  );
}

function PctRow({ path, label, mark, value, was, error, onChange }) {
  const n = num(value);
  const changed = Number.isFinite(n) && n !== was;
  const id = `r-${path}`;
  return (
    <li className="flex items-start gap-3 px-4 py-3 700:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-3 pt-2">
        {mark}
        <label htmlFor={id} className="font-display text-[14.5px] font-semibold leading-snug text-ink">
          {label}
        </label>
      </div>
      <div className="w-[120px] shrink-0">
        <div
          className={`flex h-11 items-center rounded-[12px] border bg-white px-3 transition-[border-color,box-shadow] focus-within:border-bark focus-within:shadow-[0_0_0_3px_rgb(75_60_48/0.15)] ${error ? "border-error" : "border-line"}`}
        >
          <span className="pointer-events-none mr-1 text-[15px] text-muted">+</span>
          <input
            id={id}
            data-path={path}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-invalid={error ? "true" : undefined}
            className="h-full min-w-0 flex-1 bg-transparent text-[16px] tabular-nums text-ink outline-none"
          />
          <span className="pointer-events-none ml-1.5 shrink-0 text-[13px] text-muted">%</span>
        </div>
        {error ? (
          <p className="mt-1 text-[12.5px] font-medium text-error">{error}</p>
        ) : changed ? (
          <p className="mt-1 text-right text-[12.5px] text-oak-deep">was {was}%</p>
        ) : null}
      </div>
    </li>
  );
}

function Pick({ label, value, list, onChange, wide }) {
  return (
    <label className={`block min-w-0 ${wide ? "col-span-2" : ""}`}>
      <span className="font-display text-[12.5px] font-semibold text-ink">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className={`${SELECT} mt-1`}>
        {list.map((o) => (
          <option key={o.id} value={o.id}>
            {o.name}
          </option>
        ))}
      </select>
    </label>
  );
}

function Change({ from, to }) {
  if (!from) return null;
  const pct = Math.round(((to - from) / from) * 100);
  if (!pct) return null;
  return <span className="ml-1 font-semibold text-oak-deep">{pct > 0 ? `+${pct}%` : `−${Math.abs(pct)}%`}</span>;
}

function InUse() {
  return <span className="rounded-full bg-stone px-3 py-1.5 font-display text-[12.5px] font-semibold text-bark">In use</span>;
}

function Banner({ tone, className = "", children }) {
  const look = tone === "error" ? "border-error/30 bg-error/[0.07]" : "border-oak/40 bg-oak-soft/50";
  return <div className={`rounded-[14px] border px-4 py-3 text-[14.5px] leading-relaxed text-ink ${look} ${className}`}>{children}</div>;
}

function Note({ note, className = "" }) {
  if (!note) return null;
  const color = note.tone === "error" ? "text-error" : note.tone === "ok" ? "text-bark" : "text-ink";
  return (
    <p role={note.tone === "error" ? "alert" : "status"} className={`text-[14px] font-medium leading-snug ${color} ${className}`}>
      {note.tone === "ok" && <PiCheckBold className="-mt-0.5 mr-1.5 inline h-4 w-4" aria-hidden="true" />}
      {note.text}
      {note.signIn && (
        <>
          {" "}
          <a href="/admin/login?next=/admin/shop" target="_blank" rel="noreferrer" className="underline decoration-2 underline-offset-4">
            Sign in again
          </a>{" "}
          (in a new tab), then save here.
        </>
      )}
    </p>
  );
}
