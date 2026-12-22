"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  PiArrowCounterClockwise,
  PiArrowDownBold,
  PiArrowLeftBold,
  PiArrowRightBold,
  PiArrowSquareOut,
  PiArrowUpBold,
  PiCheckBold,
  PiCheckCircle,
  PiCopy,
  PiImageSquare,
  PiMagnifyingGlass,
  PiPlusBold,
  PiTrash,
  PiUploadSimple,
  PiWarningCircle,
  PiX,
} from "react-icons/pi";
import { Swatch } from "@/components/Shop/shopBits";
import { DRAWINGS, LIMITS, SHOP_PATH, cardPhotos, checkShop, dollars, fromPrice, newItem, pluralOf, rangeOf, slugify, tempId, widths } from "@/lib/shop/fields";
import { Badge, Banner, CARD, Field, IconButton, InUse, LoadButton, Note, Section, Switch, TEXT, uploadPhoto, when } from "./editorBits";

// The shop (app/admin/shop; 12-22, the user: "make it so he can add himself
// any furniture he wants with the sizes he wishes and the colors even… a
// color wheel but also… upload the material… do everything by hand on the
// admin panel"): the pieces in the order the shop shows them (move them,
// hide one, add one, copy one), the kinds of furniture its filter offers,
// and each piece's page: its name, address and words, its photos (each may
// say which color and choices it shows), its sizes with their prices, its
// colors (a color from the wheel, or a photo of the material) and other
// choices with what they add, its drawing, the website's projects that are
// like it (the user's review, point 3: "in the admin… he would select from
// the list of projects we have currently in the site"), whether it shows. Nothing
// changes on the website until he saves; every save is kept as a version to
// load again. The check (lib/shop/fields) runs here and on the server.

const SELECT = `${TEXT} select-arrow h-11 border-line bg-[length:16px] bg-[position:right_12px_center] pr-9`;

// the catalog as typed: numbers and the details as text
const itemDraft = (it) => ({
  ...it,
  details: it.details.join("\n"),
  photos: it.photos.map((ph) => ({ ...ph, choices: { ...ph.choices } })),
  sizes: it.sizes.map((s) => ({ ...s, w: String(s.w), d: String(s.d), h: String(s.h), price: String(s.price) })),
  colors: it.colors.map((c) => ({ ...c, extra: String(c.extra) })),
  options: it.options.map((g) => ({ ...g, choices: g.choices.map((c) => ({ ...c, extra: String(c.extra) })) })),
});
const toDraft = (shop) => ({ categories: shop.categories.map((c) => ({ ...c })), items: shop.items.map(itemDraft) });
const fromDraft = (d) => ({
  categories: d.categories,
  items: d.items.map((it) => ({
    ...it,
    details: it.details
      .split("\n")
      .map((x) => x.trim())
      .filter(Boolean),
  })),
});

export default function ShopEditor({ initial, savedAt, starting, versions: firstVersions, store, problem, projects = [] }) {
  const [saved, setSaved] = useState({ shop: initial, savedAt });
  const [draft, setDraft] = useState(() => toDraft(initial));
  const [editing, setEditing] = useState(null);
  const [touched, setTouched] = useState(() => new Set());
  const [tried, setTried] = useState(false);
  const [serverErrors, setServerErrors] = useState({});
  const [note, setNote] = useState(null);
  const [busy, setBusy] = useState(false);
  const [versions, setVersions] = useState(firstVersions);
  const [upload, setUpload] = useState(null); // { key, done, total, errors }
  const clearUpload = useCallback(() => setUpload(null), []);

  const checked = useMemo(() => checkShop(fromDraft(draft)), [draft]);
  const errors = useMemo(() => ({ ...checked.errors, ...serverErrors }), [checked, serverErrors]);
  const shows = useCallback((k) => tried || [...touched].some((t) => k === t || k.startsWith(`${t}.`)), [tried, touched]);
  const error = useCallback((k) => (shows(k) ? errors[k] : undefined), [errors, shows]);
  const needsFixing = (id) => Object.keys(errors).some((k) => k.startsWith(`${id}.`) && shows(k));
  const dirty = useMemo(() => JSON.stringify(checked.shop) !== JSON.stringify(saved.shop), [checked, saved.shop]);
  const canSave = store !== "none";
  const item = draft.items.find((p) => p.id === editing) ?? null;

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

  const open = (id) => {
    setEditing(id);
    window.scrollTo({ top: 0 });
  };
  const touch = (k) => setTouched((t) => new Set(t).add(k));
  const changeItem = (id, field, value) => {
    setDraft((d) => ({ ...d, items: d.items.map((p) => (p.id === id ? { ...p, [field]: typeof value === "function" ? value(p[field]) : value } : p)) }));
    touch(`${id}.${field}`);
    setServerErrors({});
    setNote(null);
  };
  const changeCats = (fn) => {
    setDraft((d) => ({ ...d, categories: fn(d.categories) }));
    touch("categories");
    setServerErrors({});
    setNote(null);
  };
  const move = (i, dir) => {
    setDraft((d) => {
      const j = i + dir;
      if (j < 0 || j >= d.items.length) return d;
      const items = [...d.items];
      [items[i], items[j]] = [items[j], items[i]];
      return { ...d, items };
    });
    setNote(null);
  };
  const add = () => {
    const p = itemDraft(newItem(draft.items.map((x) => x.id)));
    setDraft((d) => ({ ...d, items: [p, ...d.items] }));
    open(p.id);
    setTimeout(() => document.getElementById(`${p.id}-name`)?.focus(), 50);
  };
  const copy = (p) => {
    const fresh = newItem(draft.items.map((x) => x.id));
    const c = { ...structuredClone(p), id: fresh.id, slug: "", name: `${p.name} (copy)`.slice(0, LIMITS.name + 10), shown: false };
    setDraft((d) => {
      const at = d.items.findIndex((x) => x.id === p.id);
      const items = [...d.items];
      items.splice(at + 1, 0, c);
      return { ...d, items };
    });
    open(c.id);
    setNote({ tone: "info", text: `A copy of "${p.name}" made, hidden from the shop until you switch it on. Change what's different, then save.` });
  };
  const remove = (p) => {
    if (!window.confirm(`Delete "${p.name || "this piece"}"? It goes from the shop when you save.`)) return;
    setDraft((d) => ({ ...d, items: d.items.filter((x) => x.id !== p.id) }));
    setEditing(null);
    setNote({ tone: "info", text: `"${p.name || "The piece"}" deleted. Save to take it off the website.` });
  };

  const addPhotos = async (id, files) => {
    const room = LIMITS.photos - (draft.items.find((p) => p.id === id)?.photos.length ?? 0);
    const list = [...files].slice(0, Math.max(0, room));
    const key = `${id}.photos`;
    if (!list.length) {
      setUpload({ key, done: 0, total: 0, errors: [`A piece can have ${LIMITS.photos} photos at most.`] });
      return;
    }
    setUpload({ key, done: 0, total: list.length, errors: [] });
    for (const file of list) {
      try {
        const data = await uploadPhoto(file);
        changeItem(id, "photos", (photos) => [...photos, { src: data.src, w: data.w, h: data.h, alt: "", color: null, choices: {} }]);
      } catch (e) {
        setUpload((u) => ({ ...u, errors: [...u.errors, `${file.name}: ${e.message}`] }));
      }
      setUpload((u) => ({ ...u, done: u.done + 1 }));
    }
  };
  // a photo of a material, cut square for its swatch
  const addMaterial = async (id, colorId, file) => {
    const key = `${id}.colors.${colorId}`;
    setUpload({ key, done: 0, total: 1, errors: [] });
    try {
      const data = await uploadPhoto(file, { square: 600 });
      changeItem(id, "colors", (list) => list.map((c) => (c.id === colorId ? { ...c, src: data.src, hex: null } : c)));
      setUpload(null);
    } catch (e) {
      setUpload({ key, done: 1, total: 1, errors: [e.message] });
    }
  };

  const reset = (shop, message) => {
    setDraft(toDraft(shop));
    setTouched(new Set());
    setTried(false);
    setServerErrors({});
    setNote(message);
    setEditing((e) => (shop.items.some((p) => p.id === e) ? e : null));
  };

  const save = async () => {
    setTried(true);
    if (Object.keys(checked.errors).length) {
      setNote({ tone: "error", text: "Some pieces need fixing first: they're marked in red." });
      return;
    }
    setBusy(true);
    setNote(null);
    try {
      const res = await fetch("/api/admin/shop", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ shop: fromDraft(draft) }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.errors) setServerErrors(data.errors);
        throw Object.assign(new Error(data.error || "The shop couldn't be saved. Try again."), { signIn: res.status === 401 });
      }
      setSaved({ shop: data.shop, savedAt: data.savedAt });
      setVersions(data.versions ?? []);
      reset(data.shop, { tone: "ok", text: "Saved. The shop shows these now." });
    } catch (e) {
      setNote({ tone: "error", text: e.message, signIn: e.signIn });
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
      reset(data.shop, { tone: "info", text: `Loaded the shop saved ${when(v.savedAt)}. Check it, then save to show it again.` });
    } catch (e) {
      setNote({ tone: "error", text: e.message, signIn: e.signIn });
    }
  };

  const shownCount = checked.shop.items.filter((i) => i.shown).length;

  return (
    <div className="pb-24">
      {item ? (
        <ItemForm
          p={item}
          checkedItem={checked.shop.items.find((x) => x.id === item.id)}
          savedOne={saved.shop.items.find((s) => s.id === item.id)}
          categories={draft.categories}
          projects={projects}
          error={error}
          upload={upload?.key?.startsWith(`${item.id}.`) ? upload : null}
          onBack={() => open(null)}
          onChange={(field, value) => changeItem(item.id, field, value)}
          onPhotos={(files) => addPhotos(item.id, files)}
          onMaterial={(colorId, file) => addMaterial(item.id, colorId, file)}
          onClearUpload={clearUpload}
          onCopy={() => copy(item)}
          onRemove={() => remove(item)}
        />
      ) : (
        <>
          <header>
            <h1 className="font-display text-[30px] font-bold leading-tight text-ink 700:text-[36px]">Shop</h1>
            <p className="mt-2 max-w-[44em] text-[16px] leading-relaxed text-muted">
              The pieces in your shop, in this order. Open one to change its photos, sizes, colors and prices, or add your own. Nothing changes on the
              website until you save.
            </p>
            {saved.savedAt ? (
              <p className="mt-3 flex items-center gap-1.5 text-[14px] text-muted">
                <PiCheckCircle className="h-[18px] w-[18px] text-bark" aria-hidden="true" />
                Last saved {when(saved.savedAt)}
                {store === "file" ? " (on this computer: no database is connected)" : ""}
              </p>
            ) : (
              <Banner tone="info" className="mt-4">
                <strong className="font-semibold text-ink">These are our starting pieces and prices, not yours.</strong> Their photos are drawn in 3D.
                Open each one to put in your prices and your own photos, change anything, or hide it; add the pieces you make.
              </Banner>
            )}
            {!canSave && (
              <Banner tone="error" className="mt-3">
                No database is connected on this server, so changes can&apos;t be saved here yet. Connect one in the hosting dashboard and redeploy.
              </Banner>
            )}
            {problem && (
              <Banner tone="error" className="mt-3">
                {problem}
              </Banner>
            )}
          </header>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 700:mt-8">
            <p className="text-[14.5px] text-muted">
              {draft.items.length} {draft.items.length === 1 ? "piece" : "pieces"}, {shownCount} shown in the shop
            </p>
            <button type="button" onClick={add} className="btn btn-bark btn-sm" disabled={draft.items.length >= LIMITS.items}>
              <PiPlusBold className="h-4 w-4" aria-hidden="true" />
              Add a piece
            </button>
          </div>

          <ol className={`${CARD} mt-4 divide-y divide-line/70 overflow-hidden`}>
            {draft.items.map((p, i) => (
              <ListRow
                key={p.id}
                p={p}
                done={checked.shop.items.find((x) => x.id === p.id)}
                kind={draft.categories.find((c) => c.id && c.id === p.category)?.name}
                first={i === 0}
                last={i === draft.items.length - 1}
                fix={needsFixing(p.id)}
                onOpen={() => open(p.id)}
                onUp={() => move(i, -1)}
                onDown={() => move(i, 1)}
              />
            ))}
            {!draft.items.length && <li className="px-6 py-10 text-center text-[15px] text-muted">No pieces yet. Add your first one.</li>}
          </ol>

          <Kinds categories={draft.categories} items={draft.items} error={error} onChange={changeCats} />

          <section className={`${CARD} mt-6`} aria-labelledby="h-versions">
            <div className="px-4 pb-4 pt-5 700:px-6 700:pt-6">
              <h2 id="h-versions" className="font-display text-[18px] font-bold leading-tight text-ink 700:text-[19px]">
                Saved versions
              </h2>
              <p className="mt-1 max-w-[42em] text-[14px] leading-relaxed text-muted">Every save is kept. Load one to see it here, then save to show it again.</p>
            </div>
            <ul className="divide-y divide-line/70 border-t border-line/70">
              {versions.map((v, i) => (
                <li key={v.id} className="flex min-h-[60px] items-center gap-3 px-4 py-2.5 700:px-6">
                  <span className="flex-1 text-[15px] text-ink">{when(v.savedAt)}</span>
                  {i === 0 ? <InUse /> : <LoadButton onClick={() => load(v)} />}
                </li>
              ))}
              <li className="flex min-h-[60px] items-center gap-3 px-4 py-2.5 700:px-6">
                <span className="flex-1 text-[15px] text-ink">
                  Our starting shop
                  <span className="block text-[13px] text-muted">The {starting.items.length} pieces and prices the website started with</span>
                </span>
                {versions.length === 0 ? <InUse /> : <LoadButton onClick={() => reset(starting, { tone: "info", text: "Loaded the starting shop. Save to show it again." })} />}
              </li>
            </ul>
          </section>
        </>
      )}

      {/* Save, always at hand */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <div className="mx-auto flex max-w-[1280px] items-center gap-3 px-4 py-3 700:px-6">
          <div className="min-w-0 flex-1">
            {note ? <Note note={note} next="/admin/shop" /> : <p className="text-[14px] text-muted">{dirty ? "You have changes that aren't on the website yet." : "Everything is saved."}</p>}
          </div>
          {dirty && (
            <button type="button" onClick={() => reset(saved.shop, null)} className="btn btn-line btn-sm max-550:hidden">
              Discard
            </button>
          )}
          {dirty && (
            <button
              type="button"
              onClick={() => reset(saved.shop, null)}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-bark/25 text-ink 550:hidden"
              aria-label="Discard the changes"
            >
              <PiArrowCounterClockwise className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
          <button type="button" onClick={save} disabled={!dirty || busy || !canSave} className="btn btn-bark btn-sm shrink-0 px-5">
            {busy ? (
              "Saving…"
            ) : dirty ? (
              "Save"
            ) : (
              <>
                <PiCheckBold className="h-4 w-4" aria-hidden="true" /> Saved
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function ListRow({ p, done, kind, first, last, fix, onOpen, onUp, onDown }) {
  const cover = p.photos[0];
  const range = done ? rangeOf(done) : null;
  const meta = [
    kind,
    range?.low != null ? `from ${dollars(range.low)}` : null,
    `${p.sizes.length} ${p.sizes.length === 1 ? "size" : "sizes"}`,
    p.colors.length ? `${p.colors.length} ${p.colors.length === 1 ? "color" : "colors"}` : null,
  ]
    .filter(Boolean)
    .join(", ");
  return (
    <li className="relative flex items-center gap-3 px-3 py-3 transition-colors hover:bg-white 700:gap-4 700:px-4">
      <span className="relative h-[60px] w-[80px] shrink-0 overflow-hidden rounded-[10px] bg-sand 700:h-[72px] 700:w-[96px]">
        {cover ? <Image src={cover.src} alt="" fill sizes="96px" className="object-cover" /> : <PiImageSquare className="absolute inset-0 m-auto h-7 w-7 text-muted/50" aria-hidden="true" />}
      </span>
      <div className="min-w-0 flex-1">
        <button type="button" onClick={onOpen} className="line-clamp-2 block max-w-full text-left font-display text-[15.5px] font-semibold leading-snug text-ink after:absolute after:inset-0 hover:underline">
          {p.name.trim() || "New piece"}
        </button>
        <p className="mt-0.5 truncate text-[13.5px] text-muted">{meta}</p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {!p.shown && <Badge>Hidden</Badge>}
          {fix && <Badge tone="error">Needs fixing</Badge>}
        </div>
      </div>
      <div className="relative z-10 flex shrink-0 flex-col gap-1 700:flex-row">
        <IconButton onClick={onUp} disabled={first} label={`Move "${p.name}" up`} icon={PiArrowUpBold} />
        <IconButton onClick={onDown} disabled={last} label={`Move "${p.name}" down`} icon={PiArrowDownBold} />
      </div>
    </li>
  );
}

// the kinds of furniture: the shop's filter
function Kinds({ categories, items, error, onChange }) {
  return (
    <section className={`${CARD} mt-6 p-4 700:p-6`} aria-labelledby="h-kinds">
      <h2 id="h-kinds" className="font-display text-[18px] font-bold leading-tight text-ink 700:text-[19px]">
        Kinds of furniture
      </h2>
      <p className="mt-1 max-w-[42em] text-[14px] leading-relaxed text-muted">
        The shop&apos;s filter shows these, each with the pieces of that kind. Pick each piece&apos;s kind on its page.
      </p>
      {error("categories") && <p className="mt-2 text-[13px] font-medium text-error">{error("categories")}</p>}
      <ul className="mt-4 grid gap-2.5 550:grid-cols-2 1080:grid-cols-3">
        {categories.map((c, n) => {
          const used = c.id ? items.filter((i) => i.category === c.id).length : 0;
          return (
            <li key={c.id || `new-${n}`} className="flex items-start gap-2">
              <div className="min-w-0 flex-1">
                <input
                  value={c.name}
                  maxLength={LIMITS.category + 10}
                  aria-label={`Kind ${n + 1}`}
                  placeholder="e.g. Kids' room"
                  onChange={(e) => onChange((list) => list.map((x, j) => (j === n ? { ...x, name: e.target.value } : x)))}
                  className={`${TEXT} h-11 ${error(`categories.${n}`) ? "border-error" : "border-line"}`}
                />
                <p className="mt-1 text-[12.5px] text-muted">{used ? `${used} ${used === 1 ? "piece" : "pieces"}` : c.id ? "No pieces yet" : "Save, then pick it on a piece's page"}</p>
                {error(`categories.${n}`) && <p className="text-[12.5px] font-medium text-error">{error(`categories.${n}`)}</p>}
              </div>
              <div className="pt-1">
                <IconButton
                  tone="danger"
                  label={`Remove "${c.name || `kind ${n + 1}`}"`}
                  icon={PiTrash}
                  onClick={() => {
                    if (used && !window.confirm(`Remove "${c.name}"? ${used === 1 ? "Its piece stays in the shop" : `Its ${used} pieces stay in the shop`}, with no kind.`)) return;
                    onChange((list) => list.filter((_, j) => j !== n));
                  }}
                />
              </div>
            </li>
          );
        })}
      </ul>
      <button
        type="button"
        disabled={categories.length >= LIMITS.categories}
        onClick={() => onChange((list) => [...list, { id: "", name: "" }])}
        className="mt-4 flex h-12 items-center gap-2 rounded-[14px] border border-dashed border-bark/30 px-4 font-display text-[14px] font-semibold text-bark transition-colors hover:border-bark hover:bg-white disabled:opacity-50"
      >
        <PiPlusBold className="h-4 w-4" aria-hidden="true" />
        Add a kind
      </button>
    </section>
  );
}

function ItemForm({ p, checkedItem, savedOne, categories, projects, error, upload, onBack, onChange, onPhotos, onMaterial, onClearUpload, onCopy, onRemove }) {
  const fileRef = useRef(null);
  const id = p.id;
  const live = savedOne && savedOne.shown && savedOne.photos.length > 0;
  const photosBusy = upload?.key === `${id}.photos` && upload.done < upload.total;
  const range = checkedItem ? rangeOf(checkedItem) : null;

  // done adding, nothing went wrong: the line goes after a moment
  useEffect(() => {
    if (!upload || upload.done < upload.total || upload.errors.length) return;
    const t = setTimeout(onClearUpload, 2500);
    return () => clearTimeout(t);
  }, [upload, onClearUpload]);

  const setIn = (field, n, patch) => onChange(field, (list) => list.map((x, j) => (j === n ? { ...x, ...patch } : x)));
  const moveIn = (field, n, d) =>
    onChange(field, (list) => {
      const j = n + d;
      if (j < 0 || j >= list.length) return list;
      const next = [...list];
      [next[n], next[j]] = [next[j], next[n]];
      return next;
    });
  const dropIn = (field, n) => onChange(field, (list) => list.filter((_, j) => j !== n));

  // a color or a way taken away: its photos fit any
  const dropColor = (n) => {
    const gone = p.colors[n]?.id;
    dropIn("colors", n);
    if (gone) onChange("photos", (list) => list.map((ph) => (ph.color === gone ? { ...ph, color: null } : ph)));
  };
  const dropChoice = (gi, ci) => {
    const g = p.options[gi];
    const gone = g?.choices[ci]?.id;
    setIn("options", gi, { choices: g.choices.filter((_, j) => j !== ci) });
    if (gone) onChange("photos", (list) => list.map((ph) => (ph.choices?.[g.id] === gone ? { ...ph, choices: { ...ph.choices, [g.id]: undefined } } : ph)));
  };
  const setChoice = (gi, ci, patch) => setIn("options", gi, { choices: p.options[gi].choices.map((x, j) => (j === ci ? { ...x, ...patch } : x)) });


  return (
    <div>
      <button type="button" onClick={onBack} className="-ml-2 flex min-h-[40px] items-center gap-2 rounded-full px-2 font-display text-[14px] font-semibold text-bark hover:underline">
        <PiArrowLeftBold className="h-4 w-4" aria-hidden="true" />
        All pieces
      </button>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <h1 className="min-w-0 font-display text-[28px] font-bold leading-tight text-ink 700:text-[34px]">{p.name.trim() || "New piece"}</h1>
        {live && (
          <a
            href={`${SHOP_PATH}/${savedOne.slug}`}
            target="_blank"
            rel="noreferrer"
            className="mb-1 flex items-center gap-1.5 font-display text-[14px] font-semibold text-bark underline decoration-oak decoration-2 underline-offset-4"
          >
            See it in the shop
            <PiArrowSquareOut className="h-4 w-4" aria-hidden="true" />
          </a>
        )}
      </div>

      <div className="mt-6 flex flex-col gap-5 1080:grid 1080:grid-cols-[minmax(0,1fr)_320px] 1080:items-start 1080:gap-8">
        <div className="min-w-0 space-y-5">
          <Section title="The piece">
            <Field label="Name" htmlFor={`${id}-name`} error={error(`${id}.name`)} count={[p.name.length, LIMITS.name]}>
              <input
                id={`${id}-name`}
                value={p.name}
                maxLength={LIMITS.name + 10}
                placeholder="e.g. Bench"
                onChange={(e) => onChange("name", e.target.value)}
                className={`${TEXT} h-11 ${error(`${id}.name`) ? "border-error" : "border-line"}`}
              />
            </Field>
            <div className="grid gap-4 550:grid-cols-2">
              <Field label="More than one" htmlFor={`${id}-plural`} error={error(`${id}.plural`)} hint="For its page's title and Google. Empty: its name with an s.">
                <input
                  id={`${id}-plural`}
                  value={p.plural}
                  maxLength={LIMITS.plural + 10}
                  placeholder={p.name ? pluralOf({ name: p.name.trim() }) : "e.g. Benches"}
                  onChange={(e) => onChange("plural", e.target.value)}
                  className={`${TEXT} h-11 ${error(`${id}.plural`) ? "border-error" : "border-line"}`}
                />
              </Field>
              <Field label="Kind" htmlFor={`${id}-kind`} hint="Where the shop's filter shows it.">
                <select id={`${id}-kind`} value={p.category} onChange={(e) => onChange("category", e.target.value)} className={SELECT}>
                  <option value="">None</option>
                  {categories
                    .filter((c) => c.id)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                </select>
              </Field>
            </div>
            <Field
              label="Its address on the website"
              htmlFor={`${id}-slug`}
              error={error(`${id}.slug`)}
              hint={`${savedOne ? "Change it only if you must: links to the old one stop working." : "Made from the name. Change it if you like."} Its page: ${SHOP_PATH}/${p.slug || slugify(p.name) || "…"}`}
            >
              <div className={`flex h-11 items-center rounded-[12px] border bg-white pl-3 focus-within:border-bark ${error(`${id}.slug`) ? "border-error" : "border-line"}`}>
                <span className="pointer-events-none shrink-0 text-[15px] text-muted max-1080:hidden">{SHOP_PATH}/</span>
                <input
                  id={`${id}-slug`}
                  value={p.slug}
                  placeholder={slugify(p.name) || "bench"}
                  onChange={(e) => onChange("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))}
                  className="h-full min-w-0 flex-1 bg-transparent pr-3 text-[16px] text-ink outline-none placeholder:text-muted/60"
                />
              </div>
            </Field>
            <Field label="One line about it" htmlFor={`${id}-line`} error={error(`${id}.line`)} count={[p.line.length, LIMITS.line]} hint="Under its name in the shop, and what Google shows.">
              <input
                id={`${id}-line`}
                value={p.line}
                maxLength={LIMITS.line + 10}
                onChange={(e) => onChange("line", e.target.value)}
                className={`${TEXT} h-11 ${error(`${id}.line`) ? "border-error" : "border-line"}`}
              />
            </Field>
            <Field label="About it" htmlFor={`${id}-about`} error={error(`${id}.about`)} count={[p.about.length, LIMITS.about]} hint="What it is and how it's made. An empty line starts a new paragraph.">
              <textarea
                id={`${id}-about`}
                value={p.about}
                rows={5}
                maxLength={LIMITS.about + 10}
                onChange={(e) => onChange("about", e.target.value)}
                className={`${TEXT} resize-y py-2.5 leading-relaxed ${error(`${id}.about`) ? "border-error" : "border-line"}`}
              />
            </Field>
            <Field label="What goes into it" htmlFor={`${id}-details`} error={error(`${id}.details`)} hint={`One per line, up to ${LIMITS.details}. e.g. "Soft-close drawers".`}>
              <textarea
                id={`${id}-details`}
                value={p.details}
                rows={4}
                onChange={(e) => onChange("details", e.target.value)}
                className={`${TEXT} resize-y py-2.5 leading-relaxed ${error(`${id}.details`) ? "border-error" : "border-line"}`}
              />
            </Field>
            <Field label="A note under the order button" htmlFor={`${id}-note`} error={error(`${id}.note`)} hint={'Optional. e.g. "The lamp is there for scale; it\'s not included."'}>
              <input
                id={`${id}-note`}
                value={p.note}
                maxLength={LIMITS.note + 10}
                onChange={(e) => onChange("note", e.target.value)}
                className={`${TEXT} h-11 ${error(`${id}.note`) ? "border-error" : "border-line"}`}
              />
            </Field>
          </Section>

          <Section
            title="Photos"
            note={`The first is its cover. Up to ${LIMITS.photos}. Each photo can say which color and choices it shows: when a customer picks those, its photos come first. Leave a photo on "Any" if it fits every pick. Each photo's location is taken out before it's kept.`}
          >
            {error(`${id}.photos`) && (
              <p role="alert" className="flex items-center gap-1.5 text-[14px] font-medium text-error">
                <PiWarningCircle className="h-[18px] w-[18px]" aria-hidden="true" />
                {error(`${id}.photos`)}
              </p>
            )}
            {p.photos.length > 0 && (
              <ul className="grid gap-4 550:grid-cols-2">
                {p.photos.map((ph, n) => (
                  <PhotoCard
                    key={`${ph.src}-${n}`}
                    ph={ph}
                    n={n}
                    count={p.photos.length}
                    id={id}
                    colors={p.colors}
                    options={p.options}
                    error={error(`${id}.photos.${n}.alt`)}
                    onSet={(patch) => setIn("photos", n, patch)}
                    onMove={(d) => moveIn("photos", n, d)}
                    onCover={() => onChange("photos", (list) => [list[n], ...list.filter((_, j) => j !== n)])}
                    onRemove={() => dropIn("photos", n)}
                  />
                ))}
              </ul>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
              multiple
              className="sr-only"
              tabIndex={-1}
              onChange={(e) => {
                onPhotos(e.target.files);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              disabled={photosBusy || p.photos.length >= LIMITS.photos}
              onClick={() => fileRef.current?.click()}
              className="flex h-14 w-full items-center justify-center gap-2 rounded-[14px] border border-dashed border-bark/30 font-display text-[14.5px] font-semibold text-bark transition-colors hover:border-bark hover:bg-white disabled:opacity-50"
            >
              <PiPlusBold className="h-4 w-4" aria-hidden="true" />
              {photosBusy ? `Adding ${upload.done + 1} of ${upload.total}…` : "Add photos"}
            </button>
            {upload?.key === `${id}.photos` && !photosBusy && (
              <div role="status" className="text-[14px] leading-snug">
                {upload.total - upload.errors.length > 0 && upload.total > 0 && (
                  <p className="text-bark">
                    {upload.total - upload.errors.length} {upload.total - upload.errors.length === 1 ? "photo" : "photos"} added. Say what{" "}
                    {upload.total - upload.errors.length === 1 ? "it shows" : "each shows"} under the picture, then save.
                  </p>
                )}
                {upload.errors.map((e) => (
                  <p key={e} className="mt-1 font-medium text-error">
                    {e}
                  </p>
                ))}
              </div>
            )}
          </Section>

          <Section title="Sizes and prices" note={`Each size in inches, with its price before what a color or a choice adds. Up to ${LIMITS.sizes}. The page opens on the one marked.`}>
            {error(`${id}.sizes`) && <p className="text-[13.5px] font-medium text-error">{error(`${id}.sizes`)}</p>}
            <ul className="space-y-3">
              {p.sizes.map((s, n) => (
                <li key={s.id || n} className="rounded-[16px] border border-line bg-white p-3 700:p-3.5">
                  <div className="grid grid-cols-3 gap-2.5 700:grid-cols-[minmax(0,1.3fr)_repeat(3,minmax(0,0.7fr))_minmax(0,1fr)]">
                    <Small label="Name" hint="optional" className="col-span-3 700:col-span-1" error={error(`${id}.sizes.${n}.name`)}>
                      <input
                        value={s.name}
                        maxLength={LIMITS.sizeName + 10}
                        placeholder={s.w ? `${s.w} in` : "e.g. Queen"}
                        onChange={(e) => setIn("sizes", n, { name: e.target.value })}
                        className={`${TEXT} h-10 ${error(`${id}.sizes.${n}.name`) ? "border-error" : "border-line"}`}
                      />
                    </Small>
                    {[
                      ["w", "Wide"],
                      ["d", "Deep"],
                      ["h", "High"],
                    ].map(([k, label]) => (
                      <Small key={k} label={label} hint="in" error={error(`${id}.sizes.${n}.${k}`)}>
                        <input
                          value={s[k]}
                          inputMode="decimal"
                          onChange={(e) => setIn("sizes", n, { [k]: e.target.value.replace(/[^0-9.]/g, "") })}
                          className={`${TEXT} h-10 tabular-nums ${error(`${id}.sizes.${n}.${k}`) ? "border-error" : "border-line"}`}
                        />
                      </Small>
                    ))}
                    <Small label="Price" className="col-span-3 700:col-span-1" error={error(`${id}.sizes.${n}.price`)}>
                      <Money value={s.price} onChange={(v) => setIn("sizes", n, { price: v })} bad={!!error(`${id}.sizes.${n}.price`)} />
                    </Small>
                  </div>
                  <div className="mt-2.5 flex items-center gap-2">
                    <Default name={`${id}-size`} on={p.size === s.id} onPick={() => onChange("size", s.id)} />
                    <span className="flex-1" />
                    <IconButton onClick={() => moveIn("sizes", n, -1)} disabled={n === 0} label={`Move size ${n + 1} up`} icon={PiArrowUpBold} />
                    <IconButton onClick={() => moveIn("sizes", n, 1)} disabled={n === p.sizes.length - 1} label={`Move size ${n + 1} down`} icon={PiArrowDownBold} />
                    <IconButton tone="danger" onClick={() => dropIn("sizes", n)} disabled={p.sizes.length <= 1} label={`Remove size ${n + 1}`} icon={PiTrash} />
                  </div>
                </li>
              ))}
            </ul>
            <AddButton disabled={p.sizes.length >= LIMITS.sizes} onClick={() => onChange("sizes", (list) => [...list, { id: tempId(), name: "", w: "", d: "", h: "", price: "" }])}>
              Add a size
            </AddButton>
          </Section>

          <Section
            title="Colors"
            note={`Pick each color from the wheel, or add a photo of the material (a door or a sample: a square is cut from its middle). What a color adds goes on the size's price. Up to ${LIMITS.colors}; none if it comes one way.`}
          >
            {error(`${id}.colors`) && <p className="text-[13.5px] font-medium text-error">{error(`${id}.colors`)}</p>}
            <ul className="space-y-3">
              {p.colors.map((c, n) => (
                <ColorRow
                  key={c.id || n}
                  c={c}
                  n={n}
                  id={id}
                  count={p.colors.length}
                  on={p.color === c.id}
                  error={error}
                  upload={upload?.key === `${id}.colors.${c.id}` ? upload : null}
                  onSet={(patch) => setIn("colors", n, patch)}
                  onDefault={() => onChange("color", c.id)}
                  onMove={(d) => moveIn("colors", n, d)}
                  onRemove={() => dropColor(n)}
                  onMaterial={(file) => onMaterial(c.id, file)}
                />
              ))}
            </ul>
            <AddButton
              disabled={p.colors.length >= LIMITS.colors}
              onClick={() => onChange("colors", (list) => [...list, { id: tempId(), name: "", hex: "#c8a97e", src: null, note: "", extra: "0", unit: "pct" }])}
            >
              Add a color
            </AddButton>
          </Section>

          <Section
            title="More choices"
            note={`Anything else they pick, like the doors, a top or the legs: up to ${LIMITS.options} choices, each with 2 to ${LIMITS.choices} ways. A way can add to the price.`}
          >
            {error(`${id}.options`) && <p className="text-[13.5px] font-medium text-error">{error(`${id}.options`)}</p>}
            {p.options.map((g, gi) => (
              <div key={g.id || gi} className="rounded-[16px] border border-line bg-white p-3 700:p-4">
                <div className="flex items-end gap-2">
                  <Small label="The choice" className="flex-1" error={error(`${id}.options.${gi}.name`)}>
                    <input
                      value={g.name}
                      maxLength={LIMITS.optionName + 10}
                      placeholder="e.g. Legs"
                      onChange={(e) => setIn("options", gi, { name: e.target.value })}
                      className={`${TEXT} h-10 ${error(`${id}.options.${gi}.name`) ? "border-error" : "border-line"}`}
                    />
                  </Small>
                  <IconButton
                    tone="danger"
                    label={`Remove "${g.name || "this choice"}"`}
                    icon={PiTrash}
                    onClick={() => {
                      dropIn("options", gi);
                      onChange("photos", (list) => list.map((ph) => ({ ...ph, choices: { ...ph.choices, [g.id]: undefined } })));
                    }}
                  />
                </div>
                {error(`${id}.options.${gi}.choices`) && <p className="mt-2 text-[13px] font-medium text-error">{error(`${id}.options.${gi}.choices`)}</p>}
                <ul className="mt-3 space-y-2">
                  {g.choices.map((c, ci) => (
                    <li key={c.id || ci} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2 border-t border-line/70 pt-2 700:grid-cols-[minmax(0,1fr)_200px_auto]">
                      <div className="min-w-0">
                        <input
                          value={c.name}
                          aria-label={`${g.name || "Choice"}: way ${ci + 1}`}
                          maxLength={LIMITS.choiceName + 10}
                          placeholder={ci === 0 ? "e.g. Square legs" : "e.g. Tapered legs"}
                          onChange={(e) => setChoice(gi, ci, { name: e.target.value })}
                          className={`${TEXT} h-10 ${error(`${id}.options.${gi}.choices.${ci}.name`) ? "border-error" : "border-line"}`}
                        />
                        {error(`${id}.options.${gi}.choices.${ci}.name`) && <p className="mt-1 text-[12.5px] font-medium text-error">{error(`${id}.options.${gi}.choices.${ci}.name`)}</p>}
                        <Default name={`${id}-opt-${g.id || gi}`} on={g.pick === c.id} onPick={() => setIn("options", gi, { pick: c.id })} />
                      </div>
                      <div className="col-span-2 row-start-2 700:col-span-1 700:col-start-2 700:row-start-1">
                        <Adds value={c.extra} unit={c.unit} bad={!!error(`${id}.options.${gi}.choices.${ci}.extra`)} onChange={(patch) => setChoice(gi, ci, patch)} />
                        {error(`${id}.options.${gi}.choices.${ci}.extra`) && <p className="mt-1 text-[12.5px] font-medium text-error">{error(`${id}.options.${gi}.choices.${ci}.extra`)}</p>}
                      </div>
                      <IconButton tone="danger" onClick={() => dropChoice(gi, ci)} disabled={g.choices.length <= 1} label={`Remove "${c.name || `way ${ci + 1}`}"`} icon={PiX} />
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  disabled={g.choices.length >= LIMITS.choices}
                  onClick={() => setIn("options", gi, { choices: [...g.choices, { id: tempId(), name: "", extra: "0", unit: "pct" }] })}
                  className="mt-3 flex min-h-[40px] items-center gap-1.5 rounded-full px-2 font-display text-[13.5px] font-semibold text-bark hover:underline disabled:opacity-40"
                >
                  <PiPlusBold className="h-3.5 w-3.5" aria-hidden="true" />
                  Add a way
                </button>
              </div>
            ))}
            <AddButton
              disabled={p.options.length >= LIMITS.options}
              onClick={() => {
                const a = tempId();
                onChange("options", (list) => [
                  ...list,
                  {
                    id: tempId(),
                    name: "",
                    choices: [
                      { id: a, name: "", extra: "0", unit: "pct" },
                      { id: tempId(), name: "", extra: "0", unit: "pct" },
                    ],
                    pick: a,
                  },
                ]);
              }}
            >
              Add a choice
            </AddButton>
          </Section>

          <Section title="Its drawing" note="A drawing under its photos, measured at the size they pick. Pick the one closest to the piece; a plain box shows only its outline and sizes.">
            <select aria-label="Its drawing" value={p.drawing} onChange={(e) => onChange("drawing", e.target.value)} className={SELECT}>
              {DRAWINGS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label}
                </option>
              ))}
            </select>
          </Section>

          <Section
            title="Similar things we've built"
            note={`Pick up to ${LIMITS.projects} of the website's projects that are like this piece. They show under it on its page, in this order. None picked: that part of its page doesn't show.`}
          >
            {error(`${id}.projects`) && <p className="text-[13.5px] font-medium text-error">{error(`${id}.projects`)}</p>}
            <ProjectsPick value={p.projects} projects={projects} onChange={(next) => onChange("projects", next)} />
          </Section>

          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={onCopy} className="flex min-h-[44px] items-center gap-2 rounded-full px-2 text-[14.5px] font-medium text-muted transition-colors hover:text-ink">
              <PiCopy className="h-4 w-4" aria-hidden="true" />
              Make a copy of this piece
            </button>
            <button type="button" onClick={onRemove} className="flex min-h-[44px] items-center gap-2 rounded-full px-2 text-[14.5px] font-medium text-muted transition-colors hover:text-error">
              <PiTrash className="h-4 w-4" aria-hidden="true" />
              Delete this piece
            </button>
          </div>
        </div>

        <aside className="space-y-5 max-1080:order-first 1080:sticky 1080:top-[88px]">
          <div className={`${CARD} p-4 700:p-5`}>
            <h2 className="font-display text-[16px] font-bold text-ink">On the website</h2>
            <div className="mt-3">
              <Switch on={p.shown} onClick={() => onChange("shown", (v) => !v)} label="Shown in the shop" hint="Off: kept here, hidden from the shop." />
            </div>
            {range?.low != null && (
              <p className="mt-3 border-t border-line pt-3 text-[14px] text-muted">
                Its prices:{" "}
                <span className="font-semibold tabular-nums text-ink">{range.low === range.high ? dollars(range.low) : `${dollars(range.low)} to ${dollars(range.high)}`}</span>
              </p>
            )}
          </div>
          <div className={`${CARD} p-4 max-1080:hidden 700:p-5`}>
            <h2 className="font-display text-[16px] font-bold text-ink">How it looks in the shop</h2>
            <div className="mt-3">{checkedItem && <Preview item={checkedItem} />}</div>
          </div>
        </aside>
      </div>
    </div>
  );
}

// the piece as its card in the shop shows it
function Preview({ item }) {
  const { cover } = cardPhotos(item);
  const from = fromPrice(item);
  return (
    <div className="pointer-events-none select-none">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[18px] bg-[#eadcc6]">
        {cover ? (
          <Image src={cover.src} alt="" fill sizes="290px" className="object-cover" />
        ) : (
          <span className="absolute inset-0 grid place-items-center px-6 text-center text-[14px] text-muted">Add a photo to see it here</span>
        )}
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-3">
        <p className="min-w-0 truncate font-title text-[21px] leading-tight text-ink">{item.name || "New piece"}</p>
        {from != null && (
          <p className="shrink-0 text-[13.5px] text-muted">
            from <span className="font-display font-semibold text-ink">{dollars(from)}</span>
          </p>
        )}
      </div>
      {item.line && <p className="mt-1 line-clamp-2 text-[13.5px] leading-snug text-muted">{item.line}</p>}
      <div className="mt-2 flex items-center gap-1.5">
        {item.colors.slice(0, 6).map((c) => (
          <Swatch key={c.id} color={c} className="h-4 w-4" />
        ))}
        {item.colors.length > 6 && <span className="text-[12px] text-muted">+{item.colors.length - 6}</span>}
        {item.sizes.length > 0 && <span className="ml-1.5 font-display text-[10.5px] font-semibold uppercase tracking-[0.14em] text-oak-deep">{widths(item)}</span>}
      </div>
    </div>
  );
}

// the website's projects like this piece: those picked, in order, then all of them to pick from
function ProjectsPick({ value, projects, onChange }) {
  const [find, setFind] = useState("");
  const chosen = value.map((pid) => projects.find((x) => x.id === pid) ?? { id: pid, title: "A project no longer on the website", cover: null, meta: "It won't show. Remove it.", shown: false });
  const q = find.trim().toLowerCase();
  const list = q ? projects.filter((x) => `${x.title} ${x.meta}`.toLowerCase().includes(q)) : projects;
  const full = value.length >= LIMITS.projects;
  const toggle = (pid) => onChange(value.includes(pid) ? value.filter((x) => x !== pid) : full ? value : [...value, pid]);
  const move = (n, d) => {
    const j = n + d;
    if (j < 0 || j >= value.length) return;
    const next = [...value];
    [next[n], next[j]] = [next[j], next[n]];
    onChange(next);
  };
  return (
    <>
      {chosen.length > 0 && (
        <ol className="space-y-2">
          {chosen.map((x, n) => (
            <li key={x.id} className="flex items-center gap-3 rounded-[14px] border border-line bg-white p-2 pr-2.5">
              <ProjectThumb src={x.cover} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-[14px] font-semibold text-ink">{x.title}</p>
                <p className="truncate text-[12.5px] text-muted">{x.meta}</p>
                {!x.shown && x.cover && (
                  <span className="mt-1 inline-block">
                    <Badge>Hidden on the website</Badge>
                  </span>
                )}
              </div>
              <div className="flex shrink-0 gap-1">
                <IconButton onClick={() => move(n, -1)} disabled={n === 0} label={`Move "${x.title}" up`} icon={PiArrowUpBold} />
                <IconButton onClick={() => move(n, 1)} disabled={n === chosen.length - 1} label={`Move "${x.title}" down`} icon={PiArrowDownBold} />
                <IconButton tone="danger" onClick={() => toggle(x.id)} label={`Take "${x.title}" off`} icon={PiX} />
              </div>
            </li>
          ))}
        </ol>
      )}
      <div className="overflow-hidden rounded-[16px] border border-line bg-white">
        <div className="relative border-b border-line p-2">
          <PiMagnifyingGlass className="pointer-events-none absolute left-5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted" aria-hidden="true" />
          <input
            type="search"
            value={find}
            onChange={(e) => setFind(e.target.value)}
            placeholder="Find a project by its name, room or place"
            aria-label="Find a project"
            className="h-11 w-full rounded-[10px] bg-stone pl-10 pr-3 text-[16px] text-ink outline-none placeholder:text-muted/70 focus:ring-2 focus:ring-oak/60"
          />
        </div>
        <ul className="max-h-[360px] divide-y divide-line/70 overflow-y-auto overscroll-contain">
          {list.map((x) => {
            const on = value.includes(x.id);
            return (
              <li key={x.id}>
                <label className={`flex cursor-pointer items-center gap-3 px-3 py-2 transition-colors hover:bg-stone/60 ${!on && full ? "cursor-not-allowed opacity-50" : ""}`}>
                  <input type="checkbox" checked={on} disabled={!on && full} onChange={() => toggle(x.id)} className="h-[18px] w-[18px] shrink-0 accent-[var(--color-bark)]" />
                  <ProjectThumb src={x.cover} small />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14.5px] font-medium text-ink">{x.title}</span>
                    <span className="block truncate text-[12.5px] text-muted">
                      {x.meta}
                      {!x.shown && " · Hidden on the website"}
                    </span>
                  </span>
                </label>
              </li>
            );
          })}
          {!list.length && <li className="px-4 py-6 text-center text-[14px] text-muted">{projects.length ? `No project has "${find.trim()}" in it.` : "The website has no projects yet."}</li>}
        </ul>
        <p className="border-t border-line bg-stone/50 px-3 py-2 text-[13px] text-muted">
          {value.length} of {LIMITS.projects} picked{full ? ": take one off to pick another" : ""}
        </p>
      </div>
    </>
  );
}

function ProjectThumb({ src, small = false }) {
  return (
    <span className={`relative shrink-0 overflow-hidden rounded-[8px] bg-sand ${small ? "h-[42px] w-[56px]" : "h-[48px] w-[64px]"}`}>
      {src ? <Image src={src} alt="" fill sizes="64px" className="object-cover" /> : <PiImageSquare className="absolute inset-0 m-auto h-5 w-5 text-muted/50" aria-hidden="true" />}
    </span>
  );
}

function PhotoCard({ ph, n, count, id, colors, options, error, onSet, onMove, onCover, onRemove }) {
  const altId = `${id}-alt-${n}`;
  return (
    <li className="rounded-[16px] border border-line bg-white p-2.5">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[10px] bg-sand">
        <Image src={ph.src} alt="" fill sizes="(min-width: 1080px) 300px, (min-width: 550px) 45vw, 90vw" className="object-contain" />
        {n === 0 && <span className="absolute left-2 top-2 rounded-full bg-bark px-2.5 py-1 font-display text-[11.5px] font-semibold text-cream">Cover</span>}
      </div>
      <div className="mt-2 flex items-center gap-1">
        <IconButton onClick={() => onMove(-1)} disabled={n === 0} label={`Move photo ${n + 1} earlier`} icon={PiArrowLeftBold} />
        <IconButton onClick={() => onMove(1)} disabled={n === count - 1} label={`Move photo ${n + 1} later`} icon={PiArrowRightBold} />
        {n > 0 && (
          <button type="button" onClick={onCover} className="ml-1 min-h-[36px] rounded-full px-2.5 font-display text-[13px] font-semibold text-bark hover:bg-stone">
            Make it the cover
          </button>
        )}
        <span className="flex-1" />
        <IconButton tone="danger" onClick={onRemove} label={`Remove photo ${n + 1}`} icon={PiTrash} />
      </div>
      <label htmlFor={altId} className="mt-2 block font-display text-[12.5px] font-semibold text-ink">
        What it shows
      </label>
      <textarea
        id={altId}
        value={ph.alt}
        rows={2}
        maxLength={LIMITS.alt + 10}
        placeholder="e.g. A walnut nightstand with two drawers"
        onChange={(e) => onSet({ alt: e.target.value })}
        className={`${TEXT} mt-1 resize-none py-2 text-[14.5px] leading-snug ${error ? "border-error" : "border-line"}`}
      />
      {error && <p className="mt-1 text-[12.5px] font-medium text-error">{error}</p>}
      {(colors.length > 0 || options.length > 0) && (
        <div className="mt-2.5 grid grid-cols-2 gap-2 border-t border-line/70 pt-2.5">
          {colors.length > 0 && (
            <Small label="Its color">
              <select value={ph.color ?? ""} onChange={(e) => onSet({ color: e.target.value || null })} className={`${SELECT} h-10 text-[14.5px]`}>
                <option value="">Any</option>
                {colors.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name || "New color"}
                  </option>
                ))}
              </select>
            </Small>
          )}
          {options.map((g) => (
            <Small key={g.id} label={g.name || "Choice"}>
              <select value={ph.choices?.[g.id] ?? ""} onChange={(e) => onSet({ choices: { ...ph.choices, [g.id]: e.target.value || undefined } })} className={`${SELECT} h-10 text-[14.5px]`}>
                <option value="">Any</option>
                {g.choices.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name || "New way"}
                  </option>
                ))}
              </select>
            </Small>
          ))}
        </div>
      )}
    </li>
  );
}

function ColorRow({ c, n, id, count, on, error, upload, onSet, onDefault, onMove, onRemove, onMaterial }) {
  const fileRef = useRef(null);
  const busy = upload && upload.done < upload.total;
  const k = `${id}.colors.${n}`;
  const name = c.name || `color ${n + 1}`;
  return (
    <li className="rounded-[16px] border border-line bg-white p-3 700:p-3.5">
      <div className="flex items-start gap-3">
        {/* the swatch: the color wheel opens from it */}
        <label className="relative mt-5 shrink-0 cursor-pointer rounded-full focus-within:ring-2 focus-within:ring-oak focus-within:ring-offset-2" title="Pick its color">
          <Swatch color={c} className="h-12 w-12" />
          <input
            type="color"
            value={c.hex ?? "#c8a97e"}
            onChange={(e) => onSet({ hex: e.target.value, src: null })}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            aria-label={`Pick the color of "${name}"`}
          />
        </label>
        <div className="grid min-w-0 flex-1 gap-2 700:grid-cols-[minmax(0,1fr)_200px]">
          <Small label="Name" error={error(`${k}.name`)}>
            <input value={c.name} maxLength={LIMITS.colorName + 10} placeholder="e.g. Smoked oak" onChange={(e) => onSet({ name: e.target.value })} className={`${TEXT} h-10 ${error(`${k}.name`) ? "border-error" : "border-line"}`} />
          </Small>
          <Small label="Adds" error={error(`${k}.extra`)}>
            <Adds value={c.extra} unit={c.unit} bad={!!error(`${k}.extra`)} onChange={onSet} />
          </Small>
        </div>
      </div>
      <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
          className="sr-only"
          tabIndex={-1}
          onChange={(e) => {
            if (e.target.files?.[0]) onMaterial(e.target.files[0]);
            e.target.value = "";
          }}
        />
        <button type="button" disabled={busy} onClick={() => fileRef.current?.click()} className="flex min-h-[36px] items-center gap-1.5 rounded-full px-1 font-display text-[13px] font-semibold text-bark hover:underline disabled:opacity-50">
          <PiUploadSimple className="h-4 w-4" aria-hidden="true" />
          {busy ? "Adding the photo…" : c.src ? "Another photo of the material" : "A photo of the material"}
        </button>
        {c.src && (
          <button type="button" onClick={() => onSet({ src: null, hex: c.hex ?? "#c8a97e" })} className="min-h-[36px] rounded-full px-1 font-display text-[13px] font-semibold text-muted hover:text-ink hover:underline">
            Use a color instead
          </button>
        )}
      </div>
      {upload?.errors?.length > 0 && <p className="mt-1 text-[12.5px] font-medium text-error">{upload.errors[0]}</p>}
      {error(`${k}.swatch`) && <p className="mt-1 text-[12.5px] font-medium text-error">{error(`${k}.swatch`)}</p>}
      <input
        value={c.note}
        aria-label={`A line under "${name}" when it's picked`}
        maxLength={LIMITS.colorNote + 10}
        placeholder="A line shown when it's picked (optional)"
        onChange={(e) => onSet({ note: e.target.value })}
        className={`${TEXT} mt-2 h-10 text-[14.5px] ${error(`${k}.note`) ? "border-error" : "border-line"}`}
      />
      {error(`${k}.note`) && <p className="mt-1 text-[12.5px] font-medium text-error">{error(`${k}.note`)}</p>}
      <div className="mt-2 flex items-center gap-2">
        <Default name={`${id}-color`} on={on} onPick={onDefault} />
        <span className="flex-1" />
        <IconButton onClick={() => onMove(-1)} disabled={n === 0} label={`Move "${name}" up`} icon={PiArrowUpBold} />
        <IconButton onClick={() => onMove(1)} disabled={n === count - 1} label={`Move "${name}" down`} icon={PiArrowDownBold} />
        <IconButton tone="danger" onClick={onRemove} label={`Remove "${name}"`} icon={PiTrash} />
      </div>
    </li>
  );
}

// what a color or a way adds: an amount, in dollars or percent
function Adds({ value, unit, bad, onChange }) {
  return (
    <div className={`flex h-10 items-center overflow-hidden rounded-[12px] border bg-white focus-within:border-bark ${bad ? "border-error" : "border-line"}`}>
      <span className="pointer-events-none pl-3 text-[15px] text-muted">+</span>
      <input
        value={value}
        inputMode="decimal"
        aria-label="What it adds"
        onChange={(e) => onChange({ extra: e.target.value.replace(/[^0-9.]/g, "") })}
        className="h-full min-w-0 flex-1 bg-transparent px-1.5 text-[16px] tabular-nums text-ink outline-none"
      />
      <div className="flex h-full shrink-0 border-l border-line">
        {[
          ["pct", "%"],
          ["usd", "$"],
        ].map(([u, label]) => (
          <button
            key={u}
            type="button"
            aria-pressed={unit === u}
            aria-label={u === "pct" ? "In percent" : "In dollars"}
            onClick={() => onChange({ unit: u })}
            className={`w-10 font-display text-[14px] font-semibold transition-colors ${unit === u ? "bg-bark text-cream" : "text-muted hover:text-ink"}`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

function Money({ value, onChange, bad }) {
  return (
    <div className={`flex h-10 items-center rounded-[12px] border bg-white pl-3 focus-within:border-bark ${bad ? "border-error" : "border-line"}`}>
      <span className="pointer-events-none text-[15px] text-muted">$</span>
      <input value={value} inputMode="numeric" aria-label="Price" onChange={(e) => onChange(e.target.value.replace(/[^0-9]/g, ""))} className="h-full min-w-0 flex-1 bg-transparent px-1.5 text-[16px] tabular-nums text-ink outline-none" />
    </div>
  );
}

// "the page opens on this one"
function Default({ name, on, onPick }) {
  return (
    <label className="mt-1 flex min-h-[34px] cursor-pointer items-center gap-2 text-[13.5px] text-muted">
      <input type="radio" name={name} checked={on} onChange={onPick} className="h-4 w-4 accent-[var(--color-bark)]" />
      {on ? <span className="font-semibold text-ink">The page opens on this one</span> : "Open the page on this one"}
    </label>
  );
}

function Small({ label, hint, error, className = "", children }) {
  return (
    <label className={`block min-w-0 ${className}`}>
      <span className="flex items-baseline gap-1.5 font-display text-[12.5px] font-semibold text-ink">
        {label}
        {hint && <span className="font-sans text-[12px] font-normal text-muted">{hint}</span>}
      </span>
      <span className="mt-1 block">{children}</span>
      {error && <span className="mt-1 block text-[12.5px] font-medium text-error">{error}</span>}
    </label>
  );
}

function AddButton({ disabled, onClick, children }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="flex h-12 w-full items-center justify-center gap-2 rounded-[14px] border border-dashed border-bark/30 font-display text-[14.5px] font-semibold text-bark transition-colors hover:border-bark hover:bg-white disabled:opacity-50"
    >
      <PiPlusBold className="h-4 w-4" aria-hidden="true" />
      {children}
    </button>
  );
}
