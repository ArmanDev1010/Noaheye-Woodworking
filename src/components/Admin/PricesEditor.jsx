"use client";

import { useEffect, useMemo, useState } from "react";
import { PiArrowCounterClockwise, PiCheckBold, PiCheckCircle, PiPlusBold, PiTrash, PiWarningCircle } from "react-icons/pi";
import { estimate, money } from "@/lib/pricing/estimate";
import { BASE, BASES, ITEM, ITEM_LISTS, KINDS, LISTS, MATERIAL, RATE_FIELDS, RATE_GROUPS, UNITS, checkPrices, toNumber } from "@/lib/pricing/fields";

// The admin's price list (app/admin/prices): the materials (names and
// lines the customer sees, a price by the sq ft or by the piece, offered or
// not, the default), then every group of rates as a list he can rename,
// add to and remove from, each item a price for each of something the
// planner counts (12-18), and the few fixed numbers. A sample kitchen
// beside it shows what the changes do before they're saved. Saving checks
// it all (lib/pricing/fields, here and on the server) and the planner
// prices with it from then on; every save is kept as a version to load
// again.

const finite = (n) => (Number.isFinite(n) ? n : 0);
// the list as typed: numbers as strings, so "4." can be typed
const toDraft = (p) => ({
  v: 2,
  ...Object.fromEntries(RATE_FIELDS.map((f) => [f.key, String(p[f.key])])),
  boxes: p.boxes.map((m) => ({ ...m, rate: String(m.rate) })),
  fronts: p.fronts.map((m) => ({ ...m, rate: String(m.rate) })),
  ...Object.fromEntries(ITEM_LISTS.map((g) => [g.list, (p[g.list] ?? []).map((it) => ({ ...it, rate: String(it.rate) }))])),
  defaults: { ...p.defaults },
});
// and as numbers (what isn't one yet counts as 0), for the sample
const fromDraft = (d) => ({
  ...d,
  ...Object.fromEntries(RATE_FIELDS.map((f) => [f.key, finite(toNumber(d[f.key]))])),
  boxes: d.boxes.map((m) => ({ ...m, rate: finite(toNumber(m.rate)) })),
  fronts: d.fronts.map((m) => ({ ...m, rate: finite(toNumber(m.rate)) })),
  ...Object.fromEntries(ITEM_LISTS.map((g) => [g.list, d[g.list].map((it) => ({ ...it, rate: finite(toNumber(it.rate)) }))])),
});
const sameAs = (d) => JSON.stringify(fromDraft(d), (k, v) => (typeof v === "string" ? v.trim() : v));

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
const shown = (kind, n) => {
  const k = KINDS[kind] ?? KINDS.money;
  return `${k.prefix ?? ""}${n}${k.suffix ? (k.suffix === "%" ? "%" : ` ${k.suffix}`) : ""}`;
};

const CARD = "rounded-[20px] border border-line bg-paper";
const TEXT =
  "block h-11 w-full rounded-[12px] border bg-white px-3 text-[16px] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-muted/60 focus:border-bark focus:shadow-[0_0_0_3px_rgb(75_60_48/0.15)]";

export default function PricesEditor({ initial, savedAt, starting, versions: firstVersions, sample, store, problem }) {
  const [saved, setSaved] = useState({ prices: initial, savedAt });
  const [draft, setDraft] = useState(() => toDraft(initial));
  const [touched, setTouched] = useState(() => new Set());
  const [tried, setTried] = useState(false);
  const [serverErrors, setServerErrors] = useState({});
  const [note, setNote] = useState(null);
  const [busy, setBusy] = useState(false);
  const [versions, setVersions] = useState(firstVersions);
  const [pick, setPick] = useState({ box: initial.defaults.box, doors: initial.defaults.doors });

  const errors = useMemo(() => ({ ...checkPrices(draft, saved.prices).errors, ...serverErrors }), [draft, saved.prices, serverErrors]);
  const errorAt = (path) => (tried || touched.has(path) ? errors[path] : undefined);
  const dirty = useMemo(() => sameAs(draft) !== sameAs(toDraft(saved.prices)), [draft, saved.prices]);
  const canSave = store !== "none";

  // the sample kitchen, with the prices being typed and with the saved ones
  const draftPrices = useMemo(() => fromDraft(draft), [draft]);
  const input = { items: sample.items, box: pick.box, doors: pick.doors, style: "regular" };
  const now = estimate(input, draftPrices);
  const was = estimate(input, saved.prices);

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
  const setRate = (key, value) => edit(key, (d) => ({ ...d, [key]: value }));
  const choiceOf = (list) => LISTS.find((L) => L.key === list).choice;
  // the default stays on one that's offered
  const keepDefault = (d, list) => {
    const c = choiceOf(list);
    const on = d[list].filter((m) => m.on);
    return on.some((m) => m.id === d.defaults[c]) || !on.length ? d : { ...d, defaults: { ...d.defaults, [c]: on[0].id } };
  };
  const mat = {
    set: (list, i, field, value) => edit(`${list}.${i}.${field}`, (d) => ({ ...d, [list]: d[list].map((m, j) => (j === i ? { ...m, [field]: value } : m)) })),
    toggle: (list, i) => edit(list, (d) => keepDefault({ ...d, [list]: d[list].map((m, j) => (j === i ? { ...m, on: !m.on } : m)) }, list)),
    makeDefault: (list, i) =>
      edit(list, (d) => ({
        ...d,
        [list]: d[list].map((m, j) => (j === i ? { ...m, on: true } : m)),
        defaults: { ...d.defaults, [choiceOf(list)]: d[list][i].id },
      })),
    remove: (list, i) => edit(list, (d) => keepDefault({ ...d, [list]: d[list].filter((_, j) => j !== i) }, list)),
    add: (list) => {
      const id = `new-${Math.random().toString(36).slice(2, 8)}`;
      edit(list, (d) => ({ ...d, [list]: [...d[list], { id, name: "", hint: "", rate: "", unit: "sqft", on: true }] }));
      setTimeout(() => document.getElementById(`m-${id}-name`)?.focus(), 30);
    },
  };
  // the groups' items: rename, price, what it's counted by, remove, add
  const item = {
    set: (list, i, field, value) => edit(`${list}.${i}.${field}`, (d) => ({ ...d, [list]: d[list].map((it, j) => (j === i ? { ...it, [field]: value } : it)) })),
    remove: (list, i) => edit(list, (d) => ({ ...d, [list]: d[list].filter((_, j) => j !== i) })),
    add: (g) => {
      const id = `new-${Math.random().toString(36).slice(2, 8)}`;
      edit(g.list, (d) => ({ ...d, [g.list]: [...d[g.list], { id, name: "", rate: "", per: g.per }] }));
      setTimeout(() => document.getElementById(`i-${id}-name`)?.focus(), 30);
    },
  };

  const reset = (next, message) => {
    setDraft(toDraft(next));
    setTouched(new Set());
    setTried(false);
    setServerErrors({});
    setNote(message);
  };

  const save = async () => {
    setTried(true);
    const found = checkPrices(draft, saved.prices).errors;
    if (Object.keys(found).length) {
      setNote({ tone: "error", text: "Some prices need fixing first: they're marked in red." });
      const first = [...document.querySelectorAll("[data-path]")].find((e) => found[e.dataset.path]);
      first?.scrollIntoView({ block: "center", behavior: "smooth" });
      first?.focus({ preventScroll: true });
      return;
    }
    setBusy(true);
    setNote(null);
    try {
      const res = await fetch("/api/admin/prices", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prices: draft }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.errors) setServerErrors(data.errors);
        throw Object.assign(new Error(data.error || "The prices couldn't be saved. Try again."), { signIn: res.status === 401 });
      }
      setSaved({ prices: data.prices, savedAt: data.savedAt });
      setVersions(data.versions ?? []);
      setPick((p) => ({
        box: data.prices.boxes.some((m) => m.on && m.id === p.box) ? p.box : data.prices.defaults.box,
        doors: data.prices.fronts.some((m) => m.on && m.id === p.doors) ? p.doors : data.prices.defaults.doors,
      }));
      reset(data.prices, { tone: "ok", text: "Saved. The planner prices with these now." });
    } catch (error) {
      setNote({ tone: "error", text: error.message, signIn: error.signIn });
    } finally {
      setBusy(false);
    }
  };

  const load = async (v) => {
    setNote(null);
    try {
      const res = await fetch(`/api/admin/prices?version=${v.id}`, { cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw Object.assign(new Error(data.error || "That version couldn't be loaded."), { signIn: res.status === 401 });
      reset(data.prices, { tone: "info", text: `Loaded the prices saved ${when(v.savedAt)}. Check them, then save to use them again.` });
    } catch (error) {
      setNote({ tone: "error", text: error.message, signIn: error.signIn });
    }
  };

  const range = now.count ? `${money(now.low)} – ${money(now.high)}` : "No price";
  const offered = (list) => draft[list].filter((m) => m.on);

  return (
    <div className="1080:grid 1080:grid-cols-[minmax(0,1fr)_340px] 1080:items-start 1080:gap-10 1280:grid-cols-[minmax(0,1fr)_360px]">
      <div className="min-w-0">
        <header>
          <h1 className="font-display text-[30px] font-bold leading-tight text-ink 700:text-[36px]">Prices</h1>
          <p className="mt-2 max-w-[44em] text-[16px] leading-relaxed text-muted">
            What the 3D planner&apos;s estimate is made of. Customers see only the price range it comes to, and the names and lines of the
            materials you offer. Every number on this page stays private.
          </p>
          {saved.savedAt ? (
            <p className="mt-3 flex items-center gap-1.5 text-[14px] text-muted">
              <PiCheckCircle className="h-[18px] w-[18px] text-bark" aria-hidden="true" />
              Last saved {when(saved.savedAt)}
              {store === "file" ? " (on this computer: no database is connected)" : ""}
            </p>
          ) : (
            <Banner tone="info" className="mt-4">
              <strong className="font-semibold text-ink">These are our starting estimates, not your prices.</strong> Change what&apos;s different and
              save: the planner prices with your list from then on.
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
          {LISTS.map((L) => (
            <section key={L.key} id={L.key} className={CARD} aria-labelledby={`h-${L.key}`}>
              <SectionHead id={`h-${L.key}`} title={L.title} note={L.note} />
              <div data-path={L.key} tabIndex={-1} className="space-y-3 px-3 pb-4 outline-none 700:px-6 700:pb-6">
                {draft[L.key].map((m, i) => (
                  <Material
                    key={m.id}
                    m={m}
                    at={`${L.key}.${i}`}
                    was={saved.prices[L.key].find((s) => s.id === m.id)}
                    isDefault={draft.defaults[L.choice] === m.id}
                    radio={`default-${L.key}`}
                    errorAt={errorAt}
                    example={L.example}
                    piece={L.piece}
                    onSet={(field, value) => mat.set(L.key, i, field, value)}
                    onToggle={() => mat.toggle(L.key, i)}
                    onDefault={() => mat.makeDefault(L.key, i)}
                    onRemove={() => mat.remove(L.key, i)}
                  />
                ))}
                {errors[L.key] && (
                  <p role="alert" className="flex items-center gap-1.5 text-[14px] font-medium text-error">
                    <PiWarningCircle className="h-[18px] w-[18px]" aria-hidden="true" />
                    {errors[L.key]}
                  </p>
                )}
                {draft[L.key].length < MATERIAL.most && (
                  <button
                    type="button"
                    onClick={() => mat.add(L.key)}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-[14px] border border-dashed border-bark/30 font-display text-[14px] font-semibold text-bark transition-colors hover:border-bark hover:bg-white"
                  >
                    <PiPlusBold className="h-4 w-4" aria-hidden="true" />
                    Add a material
                  </button>
                )}
              </div>
            </section>
          ))}

          {RATE_GROUPS.map((g) => (
            <section key={g.id} id={g.id} className={CARD} aria-labelledby={`h-${g.id}`}>
              <SectionHead id={`h-${g.id}`} title={g.title} note={g.note} />
              {g.fixed && (
                <div className="divide-y divide-line/70 border-t border-line/70">
                  {g.fixed.map((f) => (
                    <RateRow
                      key={f.key}
                      f={f}
                      value={draft[f.key]}
                      was={saved.prices[f.key]}
                      error={errorAt(f.key)}
                      onChange={(v) => setRate(f.key, v)}
                    />
                  ))}
                </div>
              )}
              {g.list && (
                <div data-path={g.list} tabIndex={-1} className="border-t border-line/70 outline-none">
                  {g.fixed && (
                    <p className="px-4 pb-1 pt-4 font-display text-[12px] font-semibold uppercase tracking-[0.16em] text-muted 700:px-6">
                      {g.once ? "Added once, after the markup" : "The hours for each part"}
                    </p>
                  )}
                  <div className="hidden px-6 pb-1 pt-3 font-display text-[12px] font-semibold text-muted 700:grid 700:grid-cols-[minmax(0,1fr)_minmax(0,230px)_176px_40px] 700:gap-3" aria-hidden="true">
                    <span>Name</span>
                    <span>{g.once ? "" : "For each"}</span>
                    <span>{g.kind === "hours" ? "Hours" : "Price"}</span>
                    <span />
                  </div>
                  <ul className="divide-y divide-line/70">
                    {draft[g.list].map((it, i) => (
                      <ItemRow
                        key={it.id}
                        it={it}
                        g={g}
                        at={`${g.list}.${i}`}
                        was={saved.prices[g.list]?.find((s) => s.id === it.id)}
                        errorAt={errorAt}
                        onSet={(field, value) => item.set(g.list, i, field, value)}
                        onRemove={() => item.remove(g.list, i)}
                      />
                    ))}
                  </ul>
                  {errors[g.list] && (
                    <p role="alert" className="flex items-center gap-1.5 px-4 pb-2 text-[14px] font-medium text-error 700:px-6">
                      <PiWarningCircle className="h-[18px] w-[18px]" aria-hidden="true" />
                      {errors[g.list]}
                    </p>
                  )}
                  {draft[g.list].length < ITEM.most && (
                    <div className="px-3 pb-4 pt-1 700:px-6 700:pb-6">
                      <button
                        type="button"
                        onClick={() => item.add(g)}
                        className="flex h-12 w-full items-center justify-center gap-2 rounded-[14px] border border-dashed border-bark/30 font-display text-[14px] font-semibold text-bark transition-colors hover:border-bark hover:bg-white"
                      >
                        <PiPlusBold className="h-4 w-4" aria-hidden="true" />
                        {g.add}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </section>
          ))}

          <section id="versions" className={CARD} aria-labelledby="h-versions">
            <SectionHead
              id="h-versions"
              title="Saved versions"
              note="Every save is kept. Load one to see it on this page, then save to use it again."
            />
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
                  Our starting estimates
                  <span className="block text-[13px] text-muted">The list the website started with</span>
                </span>
                {versions.length === 0 ? (
                  <InUse />
                ) : (
                  <button
                    type="button"
                    onClick={() => reset(starting, { tone: "info", text: "Loaded our starting estimates. Save to use them again." })}
                    className="btn btn-line min-h-[40px] px-4 text-[13.5px]"
                  >
                    Load
                  </button>
                )}
              </li>
            </ul>
          </section>
        </div>
      </div>

      {/* the sample kitchen. On a wide screen it stays in view, never taller
          than the window: Save at its foot, always showing; what doesn't fit
          above it scrolls inside (the user, 12-09: Save was below the fold) */}
      <aside className="mt-5 700:mt-6 1080:sticky 1080:top-[88px] 1080:mt-0" aria-labelledby="h-sample">
        <div className={`${CARD} 1080:flex 1080:max-h-[calc(100svh-112px)] 1080:flex-col 1080:overflow-hidden`}>
          <div className="p-5 700:p-6 1080:min-h-0 1080:flex-1 1080:overflow-y-auto 1080:overscroll-contain">
            <p className="font-display text-[11px] font-semibold uppercase tracking-[0.22em] text-oak-deep">Try it on a sample</p>
            <h2 id="h-sample" className="mt-1.5 font-display text-[19px] font-bold leading-tight text-ink">
              {sample.title}
            </h2>
            <p className="mt-1 text-[13.5px] leading-snug text-muted">{sample.line}</p>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <Select label="Boxes" value={now.box ?? ""} list={offered("boxes")} onChange={(box) => setPick((p) => ({ ...p, box }))} />
              <Select label="Doors" value={now.doors ?? ""} list={offered("fronts")} onChange={(doors) => setPick((p) => ({ ...p, doors }))} />
            </div>

            <div className="mt-4 rounded-[14px] bg-stone/80 px-4 py-3.5">
              <p className="font-display text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">The customer sees</p>
              <p className="mt-1 font-display text-[25px] font-bold leading-tight tabular-nums text-ink">{range}</p>
              {dirty && was.count > 0 && now.count > 0 && (
                <p className="mt-1 text-[13.5px] text-muted">
                  With the saved prices {money(was.low)} – {money(was.high)} <Change from={was.total} to={now.total} />
                </p>
              )}
            </div>

            {now.count > 0 && (
              <>
                <dl className="mt-4 space-y-1.5 text-[14px]">
                  <Line label="Boxes" value={now.parts.boxes} />
                  <Line label="Doors and fronts" value={now.parts.fronts} />
                  <Line label="Hardware" value={now.parts.hardware} />
                  <Line label="Shop labor" value={now.parts.labor} />
                  <Line label="Installation" value={now.parts.install} />
                  <Line label="Cost" value={now.cost} strong rule />
                  <Line label={`Markup ${draftPrices.markupPct}%`} value={now.markup} plus />
                  {now.charges.map((c, i) => (
                    <Line key={`${c.id}-${i}`} label={c.name.trim() || "(no name yet)"} value={c.amount} plus />
                  ))}
                  <Line label="Total" value={now.total} strong rule />
                </dl>
                <p className="mt-2 text-[13px] text-muted">Shown as a range, {draftPrices.rangePct}% below and above.</p>
              </>
            )}
          </div>

          <div className="hidden shrink-0 border-t border-line bg-paper px-6 py-4 1080:block">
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
                <button type="button" onClick={() => reset(saved.prices, null)} className="btn btn-line btn-sm">
                  Discard
                </button>
              )}
            </div>
            <Note note={note} className="mt-3" />
          </div>
        </div>
      </aside>

      {/* a phone: the sample's price and Save, always at hand */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur 1080:hidden">
        <Note note={note} className="border-b border-line px-4 py-2.5" />
        <div className="flex items-center gap-2.5 px-4 py-3">
          <div className="min-w-0 flex-1">
            <p className="font-display text-[10.5px] font-semibold uppercase tracking-[0.18em] text-muted">Sample kitchen</p>
            <p className="font-display text-[17px] font-bold tabular-nums text-ink">{range}</p>
          </div>
          {dirty && (
            <button
              type="button"
              onClick={() => reset(saved.prices, null)}
              className="grid h-11 w-11 place-items-center rounded-full border border-bark/25 text-ink"
              aria-label="Discard the changes"
            >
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

function RateRow({ f, value, was, error, onChange }) {
  const n = toNumber(value);
  const changed = Number.isFinite(n) && n !== was;
  const id = `r-${f.key}`;
  return (
    <div className="flex items-start gap-3 px-4 py-3 700:gap-5 700:px-6">
      <div className="min-w-0 flex-1 pt-[11px]">
        <label htmlFor={id} className="font-display text-[14.5px] font-semibold leading-snug text-ink">
          {f.label}
        </label>
        {f.help && <p className="mt-0.5 text-[13.5px] leading-snug text-muted">{f.help}</p>}
      </div>
      <div className="w-[156px] shrink-0 700:w-[184px]">
        <NumberInput id={id} path={f.key} kind={f.kind} unit={f.unit} value={value} invalid={Boolean(error)} onChange={onChange} />
        {error ? (
          <p className="mt-1 text-[12.5px] font-medium text-error">{error}</p>
        ) : changed ? (
          <p className="mt-1 text-right text-[12.5px] text-oak-deep">was {shown(f.kind, was)}</p>
        ) : null}
      </div>
    </div>
  );
}

// an item of a group: its name, what it's counted by (the whole job's are
// once), its price or hours for each, and Remove
function ItemRow({ it, g, at, was, errorAt, onSet, onRemove }) {
  const err = (field) => errorAt(`${at}.${field}`);
  const basis = BASE[g.once ? "job" : it.per] ?? BASE[g.per];
  const n = toNumber(it.rate);
  const changed = was && Number.isFinite(n) && (n !== was.rate || (!g.once && it.per !== was.per));
  const unit = g.kind === "hours" ? `h / ${basis.one}` : `/ ${basis.one}`;
  const groups = [...new Set(BASES.map((b) => b.group))].filter((x) => x !== "Once");
  return (
    <li className="px-4 py-3 700:px-6">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-2 gap-y-2 700:grid-cols-[minmax(0,1fr)_minmax(0,230px)_176px_40px] 700:gap-x-3">
        <div className="min-w-0">
          <input
            id={`i-${it.id}-name`}
            data-path={`${at}.name`}
            value={it.name}
            maxLength={ITEM.name + 10}
            placeholder={`e.g. ${g.example}`}
            onChange={(e) => onSet("name", e.target.value)}
            aria-label="Name"
            aria-invalid={err("name") ? "true" : undefined}
            className={`${TEXT} ${err("name") ? "border-error" : "border-line"}`}
          />
          {err("name") && <p className="mt-1 text-[12.5px] font-medium text-error">{err("name")}</p>}
        </div>
        <button
          type="button"
          onClick={onRemove}
          className="grid h-11 w-10 place-items-center rounded-full text-muted transition-colors hover:bg-error/10 hover:text-error 700:order-last"
          aria-label={`Remove ${it.name.trim() || "this one"}`}
        >
          <PiTrash className="h-[18px] w-[18px]" aria-hidden="true" />
        </button>
        <div className="col-span-2 flex items-start gap-2 700:contents">
          <div className="min-w-0 flex-1">
            {g.once ? (
              <p className="flex h-11 items-center text-[14px] text-muted">Once, on the job</p>
            ) : (
              <select
                data-path={`${at}.per`}
                value={it.per}
                onChange={(e) => onSet("per", e.target.value)}
                aria-label="For each"
                className={`block h-11 w-full select-arrow rounded-[12px] border bg-white bg-[length:16px] bg-[position:right_10px_center] pl-3 pr-8 text-[15px] text-ink outline-none focus:border-bark ${err("per") ? "border-error" : "border-line"}`}
              >
                {groups.map((gr) => (
                  <optgroup key={gr} label={gr}>
                    {BASES.filter((b) => b.group === gr).map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.label}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            )}
          </div>
          <div className="w-[150px] shrink-0 700:w-auto">
            <NumberInput id={`i-${it.id}-rate`} path={`${at}.rate`} kind={g.kind} unit={unit} value={it.rate} invalid={Boolean(err("rate"))} onChange={(v) => onSet("rate", v)} />
            {err("rate") ? (
              <p className="mt-1 text-[12.5px] font-medium text-error">{err("rate")}</p>
            ) : changed ? (
              <p className="mt-1 text-right text-[12.5px] text-oak-deep">
                was {g.kind === "hours" ? `${was.rate} h` : `$${was.rate}`} / {BASE[was.per]?.one ?? basis.one}
              </p>
            ) : null}
          </div>
        </div>
      </div>
      {!g.once && basis.help && <p className="mt-1.5 text-[13px] leading-snug text-muted">{basis.help}</p>}
    </li>
  );
}

function NumberInput({ id, path, kind, unit, value, invalid, onChange }) {
  const k = KINDS[kind] ?? KINDS.money;
  const suffix = unit ?? k.suffix;
  return (
    <div
      className={`flex h-11 items-center rounded-[12px] border bg-white px-3 transition-[border-color,box-shadow] focus-within:border-bark focus-within:shadow-[0_0_0_3px_rgb(75_60_48/0.15)] ${invalid ? "border-error" : "border-line"}`}
    >
      {k.prefix && <span className="pointer-events-none mr-1 text-[15px] text-muted">{k.prefix}</span>}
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
      {suffix && <span className="pointer-events-none ml-1.5 shrink-0 text-[13px] text-muted">{suffix}</span>}
    </div>
  );
}

function Material({ m, at, was, isDefault, radio, errorAt, example, piece, onSet, onToggle, onDefault, onRemove }) {
  const n = toNumber(m.rate);
  const changed = was && Number.isFinite(n) && (n !== was.rate || m.unit !== was.unit);
  const per = (unit) => (unit === "each" ? `/ ${piece}` : "/ sq ft");
  const err = (field) => errorAt(`${at}.${field}`);
  return (
    <div className={`rounded-[16px] border p-3.5 transition-colors 700:p-4 ${m.on ? "border-line bg-white" : "border-dashed border-line bg-stone/60"}`}>
      <div className="flex gap-3">
        <div className="min-w-0 flex-1">
          <label htmlFor={`m-${m.id}-name`} className="flex h-5 items-center gap-2 font-display text-[12.5px] font-semibold text-ink">
            Name
            {!was && <span className="rounded-full bg-oak-soft px-2 text-[11px] font-semibold leading-[18px] text-ink">New</span>}
          </label>
          <input
            id={`m-${m.id}-name`}
            data-path={`${at}.name`}
            value={m.name}
            maxLength={MATERIAL.name + 10}
            placeholder={`e.g. ${example}`}
            onChange={(e) => onSet("name", e.target.value)}
            aria-invalid={err("name") ? "true" : undefined}
            className={`${TEXT} mt-1 ${err("name") ? "border-error" : "border-line"}`}
          />
          {err("name") && <p className="mt-1 text-[12.5px] font-medium text-error">{err("name")}</p>}
        </div>
        <div className="w-[148px] shrink-0 700:w-[184px]">
          <label htmlFor={`m-${m.id}-rate`} className="flex h-5 items-center font-display text-[12.5px] font-semibold text-ink">
            Price
          </label>
          <div className="mt-1">
            <NumberInput id={`m-${m.id}-rate`} path={`${at}.rate`} kind="money" unit={per(m.unit)} value={m.rate} invalid={Boolean(err("rate"))} onChange={(v) => onSet("rate", v)} />
          </div>
          {err("rate") ? (
            <p className="mt-1 text-[12.5px] font-medium text-error">{err("rate")}</p>
          ) : changed ? (
            <p className="mt-1 text-right text-[12.5px] text-oak-deep">
              was ${was.rate} {per(was.unit)}
            </p>
          ) : null}
        </div>
      </div>
      <label htmlFor={`m-${m.id}-hint`} className="mt-3 flex items-baseline justify-between gap-2 font-display text-[12.5px] font-semibold text-ink">
        The line the customer sees under it
        <span className="font-sans text-[12px] font-normal text-muted">optional</span>
      </label>
      <input
        id={`m-${m.id}-hint`}
        data-path={`${at}.hint`}
        value={m.hint}
        maxLength={MATERIAL.hint + 10}
        onChange={(e) => onSet("hint", e.target.value)}
        aria-invalid={err("hint") ? "true" : undefined}
        className={`${TEXT} mt-1 ${err("hint") ? "border-error" : "border-line"}`}
      />
      {err("hint") && <p className="mt-1 text-[12.5px] font-medium text-error">{err("hint")}</p>}
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2" role="group" aria-label={`How ${m.name || "it"} is priced`}>
        <span className="font-display text-[12.5px] font-semibold text-ink">Priced</span>
        <span className="inline-flex rounded-full border border-line bg-stone/70 p-[3px]">
          {Object.entries(UNITS).map(([u, label]) => (
            <button
              key={u}
              type="button"
              aria-pressed={m.unit === u}
              onClick={() => onSet("unit", u)}
              className={`rounded-full px-3.5 py-1.5 text-[13.5px] font-medium transition-colors ${m.unit === u ? "bg-bark text-cream" : "text-ink hover:bg-white"}`}
            >
              {label}
            </button>
          ))}
        </span>
        <span className="text-[13px] text-muted">{m.unit === "each" ? `each ${piece}, one price` : "by its size"}</span>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
        <button type="button" role="switch" aria-checked={m.on} onClick={onToggle} className="flex min-h-[36px] items-center gap-2.5 text-[14px] font-medium text-ink">
          <span className={`relative h-6 w-10 shrink-0 rounded-full transition-colors ${m.on ? "bg-bark" : "bg-sand"}`}>
            <span className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${m.on ? "translate-x-4" : ""}`} />
          </span>
          {m.on ? "Offered" : "Not offered"}
        </button>
        <label className={`flex min-h-[36px] cursor-pointer items-center gap-2 text-[14px] font-medium ${m.on ? "text-ink" : "text-muted"}`}>
          <input type="radio" name={radio} checked={isDefault} onChange={onDefault} className="h-[18px] w-[18px] accent-bark" />
          Default
        </label>
        <button
          type="button"
          onClick={onRemove}
          className="ml-auto flex min-h-[36px] items-center gap-1.5 rounded-full px-2 text-[13.5px] font-medium text-muted transition-colors hover:text-error"
          aria-label={`Remove ${m.name || "this material"}`}
        >
          <PiTrash className="h-4 w-4" aria-hidden="true" />
          Remove
        </button>
      </div>
    </div>
  );
}

function Select({ label, value, list, onChange }) {
  return (
    <label className="block">
      <span className="font-display text-[12px] font-semibold text-muted">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 block h-10 w-full select-arrow rounded-[10px] border border-line bg-white bg-[length:16px] bg-[position:right_10px_center] pl-3 pr-8 text-[14.5px] text-ink outline-none focus:border-bark"
      >
        {list.map((m) => (
          <option key={m.id} value={m.id}>
            {m.name.trim() || "(no name yet)"}
          </option>
        ))}
      </select>
    </label>
  );
}

function Line({ label, value, strong, rule, plus }) {
  return (
    <div className={`flex items-baseline justify-between gap-3 ${rule ? "border-t border-line pt-1.5" : ""}`}>
      <dt className={strong ? "font-semibold text-ink" : "text-muted"}>
        {plus ? "+ " : ""}
        {label}
      </dt>
      <dd className={`tabular-nums ${strong ? "font-semibold text-ink" : "text-ink"}`}>{money(value)}</dd>
    </div>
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
          <a href="/admin/login?next=/admin/prices" target="_blank" rel="noreferrer" className="underline decoration-2 underline-offset-4">
            Sign in again
          </a>{" "}
          (in a new tab), then save here.
        </>
      )}
    </p>
  );
}
