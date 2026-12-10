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
  PiImageSquare,
  PiPlusBold,
  PiStarFill,
  PiTrash,
  PiWarningCircle,
} from "react-icons/pi";
import ProjectTile from "@/components/Projects/ProjectTile";
import { SERVICE_AREAS } from "@/data/areas";
import { LIMITS, SERVICES, STYLES, checkProjects, newProject, serviceOf, slugify } from "@/lib/projects/fields";

// The website's projects (app/admin/projects): the list in the order the
// Projects page shows them (move them up and down, hide one, add one), and
// each one's page: its name and address, rooms, place and year, words,
// details, photos (added from his computer or phone: made 2400px in the
// browser, then again on the server without their location), and whether
// it shows. Nothing changes on the website until he saves; every save is
// kept as a version to load again. The check (lib/projects/fields) runs
// here and on the server.

// the list as typed: the year and the features as text
const toDraft = (p) => ({ ...p, year: p.year == null ? "" : String(p.year), features: p.features.join("\n"), photos: p.photos.map((ph) => ({ ...ph })) });
const fromDraft = (d) => {
  const y = String(d.year).trim();
  return {
    ...d,
    year: y === "" ? null : Number(y),
    features: d.features
      .split("\n")
      .map((f) => f.trim())
      .filter(Boolean),
  };
};
const sameAs = (list) => JSON.stringify(list.map(fromDraft), (k, v) => (typeof v === "string" ? v.trim() : v));

const when = (iso) =>
  new Date(iso).toLocaleString("en-US", {
    timeZone: "America/Los_Angeles",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

// a photo from his computer or phone, made 2400px and a JPEG in the
// browser (the host takes 4.5 MB a request; a phone's photo is more)
async function shrink(file) {
  let bitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("this photo can't be opened here. Save it as a JPEG first (an iPhone's HEIC photos open on the iPhone itself).");
  }
  const scale = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  return canvas.toDataURL("image/jpeg", 0.88);
}

const CARD = "rounded-[20px] border border-line bg-paper";
const TEXT =
  "block w-full rounded-[12px] border bg-white px-3 text-[16px] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-muted/60 focus:border-bark focus:shadow-[0_0_0_3px_rgb(75_60_48/0.15)]";

export default function ProjectsEditor({ initial, savedAt, starting, versions: firstVersions, store, problem }) {
  const [saved, setSaved] = useState({ projects: initial, savedAt });
  const [draft, setDraft] = useState(() => initial.map(toDraft));
  const [editing, setEditing] = useState(null);
  const [touched, setTouched] = useState(() => new Set());
  const [tried, setTried] = useState(false);
  const [serverErrors, setServerErrors] = useState({});
  const [note, setNote] = useState(null);
  const [busy, setBusy] = useState(false);
  const [versions, setVersions] = useState(firstVersions);
  const [upload, setUpload] = useState(null); // { id, done, total, errors }
  const clearUpload = useCallback(() => setUpload(null), []);

  const errors = useMemo(() => ({ ...checkProjects(draft.map(fromDraft)).errors, ...serverErrors }), [draft, serverErrors]);
  const shownError = (key) => (tried || touched.has(key) ? errors[key] : undefined);
  const needsFixing = (id) => Object.keys(errors).some((k) => k.startsWith(`${id}.`) && (tried || touched.has(k) || touched.has(k.split(".").slice(0, 2).join("."))));
  const dirty = useMemo(() => sameAs(draft) !== sameAs(saved.projects.map(toDraft)), [draft, saved.projects]);
  const canSave = store !== "none";
  const project = draft.find((p) => p.id === editing) ?? null;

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
  const change = (id, field, value) => {
    setDraft((list) => list.map((p) => (p.id === id ? { ...p, [field]: typeof value === "function" ? value(p[field]) : value } : p)));
    setTouched((t) => new Set(t).add(`${id}.${field}`));
    setServerErrors({});
    setNote(null);
  };
  const move = (i, d) => {
    setDraft((list) => {
      const j = i + d;
      if (j < 0 || j >= list.length) return list;
      const next = [...list];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
    setNote(null);
  };
  const add = () => {
    const p = toDraft(newProject(draft.map((d) => d.id)));
    setDraft((list) => [p, ...list]);
    open(p.id);
    setTimeout(() => document.getElementById(`${p.id}-title`)?.focus(), 50);
  };
  const remove = (p) => {
    if (!window.confirm(`Delete "${p.title || "this project"}"? It goes from the website when you save.`)) return;
    setDraft((list) => list.filter((x) => x.id !== p.id));
    setEditing(null);
    setNote({ tone: "info", text: `"${p.title || "The project"}" deleted. Save to take it off the website.` });
  };

  const addPhotos = async (id, files) => {
    const room = LIMITS.photos - (draft.find((p) => p.id === id)?.photos.length ?? 0);
    const list = [...files].slice(0, Math.max(0, room));
    if (!list.length) {
      setUpload({ id, done: 0, total: 0, errors: [`A project can have ${LIMITS.photos} photos at most.`] });
      return;
    }
    setUpload({ id, done: 0, total: list.length, errors: [] });
    for (const file of list) {
      try {
        const image = await shrink(file);
        const res = await fetch("/api/admin/photos", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image }) });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(res.status === 401 ? "you've been signed out. Sign in again in a new tab, then add it again." : data.error || "it couldn't be added. Try again.");
        change(id, "photos", (photos) => [...photos, { src: data.src, w: data.w, h: data.h, alt: "" }]);
      } catch (error) {
        setUpload((u) => ({ ...u, errors: [...u.errors, `${file.name}: ${error.message}`] }));
      }
      setUpload((u) => ({ ...u, done: u.done + 1 }));
    }
  };

  const reset = (list, message) => {
    setDraft(list.map(toDraft));
    setTouched(new Set());
    setTried(false);
    setServerErrors({});
    setNote(message);
    setEditing((e) => (list.some((p) => p.id === e) ? e : null));
  };

  const save = async () => {
    setTried(true);
    const found = checkProjects(draft.map(fromDraft)).errors;
    if (Object.keys(found).length) {
      setNote({ tone: "error", text: "Some projects need fixing first: they're marked in red." });
      return;
    }
    setBusy(true);
    setNote(null);
    try {
      const res = await fetch("/api/admin/projects", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projects: draft.map(fromDraft) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.errors) setServerErrors(data.errors);
        throw Object.assign(new Error(data.error || "The projects couldn't be saved. Try again."), { signIn: res.status === 401 });
      }
      setSaved({ projects: data.projects, savedAt: data.savedAt });
      setVersions(data.versions ?? []);
      reset(data.projects, { tone: "ok", text: "Saved. The website shows these now." });
    } catch (error) {
      setNote({ tone: "error", text: error.message, signIn: error.signIn });
    } finally {
      setBusy(false);
    }
  };

  const load = async (v) => {
    setNote(null);
    try {
      const res = await fetch(`/api/admin/projects?version=${v.id}`, { cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw Object.assign(new Error(data.error || "That version couldn't be loaded."), { signIn: res.status === 401 });
      reset(data.projects, { tone: "info", text: `Loaded the projects saved ${when(v.savedAt)}. Check them, then save to show them again.` });
    } catch (error) {
      setNote({ tone: "error", text: error.message, signIn: error.signIn });
    }
  };

  const places = useMemo(
    () => [...new Set([...draft.map((p) => p.place.trim()).filter(Boolean), ...SERVICE_AREAS.map((a) => a.name)])].sort((a, b) => a.localeCompare(b)),
    [draft],
  );

  return (
    <div className="pb-24">
      <datalist id="places">
        {places.map((p) => (
          <option key={p} value={p} />
        ))}
      </datalist>

      {project ? (
        <ProjectForm
          p={project}
          savedOne={saved.projects.find((s) => s.id === project.id)}
          error={shownError}
          upload={upload?.id === project.id ? upload : null}
          onBack={() => open(null)}
          onChange={(field, value) => change(project.id, field, value)}
          onPhotos={(files) => addPhotos(project.id, files)}
          onClearUpload={clearUpload}
          onRemove={() => remove(project)}
        />
      ) : (
        <>
          <header>
            <h1 className="font-display text-[30px] font-bold leading-tight text-ink 700:text-[36px]">Projects</h1>
            <p className="mt-2 max-w-[44em] text-[16px] leading-relaxed text-muted">
              The jobs on the website&apos;s Projects page, in this order. Open one to change its words and photos, or add a new one. Nothing
              changes on the website until you save.
            </p>
            {saved.savedAt ? (
              <p className="mt-3 flex items-center gap-1.5 text-[14px] text-muted">
                <PiCheckCircle className="h-[18px] w-[18px] text-bark" aria-hidden="true" />
                Last saved {when(saved.savedAt)}
                {store === "file" ? " (on this computer: no database is connected)" : ""}
              </p>
            ) : (
              <Banner tone="info" className="mt-4">
                <strong className="font-semibold text-ink">We wrote these from the photos you sent.</strong> The place is where each photo was taken
                and the year when; the rest is our best guess. Open each one marked &quot;Check&quot;, correct what&apos;s wrong, switch on
                &quot;Details checked&quot; and save.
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
              {draft.length} {draft.length === 1 ? "project" : "projects"}, {draft.filter((p) => p.published).length} shown on the website
            </p>
            <button type="button" onClick={add} className="btn btn-bark btn-sm">
              <PiPlusBold className="h-4 w-4" aria-hidden="true" />
              Add a project
            </button>
          </div>

          <ol className={`${CARD} mt-4 divide-y divide-line/70 overflow-hidden`}>
            {draft.map((p, i) => (
              <ListRow
                key={p.id}
                p={p}
                first={i === 0}
                last={i === draft.length - 1}
                fix={needsFixing(p.id)}
                onOpen={() => open(p.id)}
                onUp={() => move(i, -1)}
                onDown={() => move(i, 1)}
              />
            ))}
            {!draft.length && <li className="px-6 py-10 text-center text-[15px] text-muted">No projects yet. Add your first one.</li>}
          </ol>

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
                  The website&apos;s starting list
                  <span className="block text-[13px] text-muted">The {starting.length} projects we wrote from your photos</span>
                </span>
                {versions.length === 0 ? (
                  <InUse />
                ) : (
                  <LoadButton onClick={() => reset(starting, { tone: "info", text: "Loaded the starting list. Save to show it again." })} />
                )}
              </li>
            </ul>
          </section>
        </>
      )}

      {/* Save, always at hand */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <div className="mx-auto flex max-w-[1280px] items-center gap-3 px-4 py-3 700:px-6">
          <div className="min-w-0 flex-1">
            {note ? (
              <Note note={note} />
            ) : (
              <p className="text-[14px] text-muted">{dirty ? "You have changes that aren't on the website yet." : "Everything is saved."}</p>
            )}
          </div>
          {dirty && (
            <button type="button" onClick={() => reset(saved.projects, null)} className="btn btn-line btn-sm max-550:hidden">
              Discard
            </button>
          )}
          {dirty && (
            <button
              type="button"
              onClick={() => reset(saved.projects, null)}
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

function ListRow({ p, first, last, fix, onOpen, onUp, onDown }) {
  const cover = p.photos[0];
  const meta = [p.services.map((s) => serviceOf(s)?.one).join(", "), p.place, p.year].filter(Boolean).join(", ");
  return (
    <li className="relative flex items-center gap-3 px-3 py-3 transition-colors hover:bg-white 700:gap-4 700:px-4">
      <span className="relative h-[60px] w-[80px] shrink-0 overflow-hidden rounded-[10px] bg-sand 700:h-[72px] 700:w-[96px]">
        {cover ? (
          <Image src={cover.src} alt="" fill sizes="96px" className="object-cover" />
        ) : (
          <PiImageSquare className="absolute inset-0 m-auto h-7 w-7 text-muted/50" aria-hidden="true" />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <button type="button" onClick={onOpen} className="line-clamp-2 block max-w-full text-left font-display text-[15.5px] font-semibold leading-snug text-ink after:absolute after:inset-0 hover:underline">
          {p.title.trim() || "New project"}
        </button>
        <p className="mt-0.5 truncate text-[13.5px] text-muted">{meta || "No details yet"}</p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {!p.published && <Badge>Hidden</Badge>}
          {p.featured && (
            <Badge tone="oak">
              <PiStarFill className="h-3 w-3" aria-hidden="true" /> Featured
            </Badge>
          )}
          {p.check && <Badge tone="oak">Check</Badge>}
          {fix && <Badge tone="error">Needs fixing</Badge>}
        </div>
      </div>
      <div className="relative z-10 flex shrink-0 flex-col gap-1 700:flex-row">
        <IconButton onClick={onUp} disabled={first} label={`Move "${p.title}" up`} icon={PiArrowUpBold} />
        <IconButton onClick={onDown} disabled={last} label={`Move "${p.title}" down`} icon={PiArrowDownBold} />
      </div>
    </li>
  );
}

function ProjectForm({ p, savedOne, error, upload, onBack, onChange, onPhotos, onClearUpload, onRemove }) {
  const fileRef = useRef(null);
  const id = p.id;
  const address = slugify(p.slug || p.title);
  const preview = { ...fromDraft(p), slug: address || "new" };
  const live = savedOne?.published && savedOne.photos.length > 0;
  const busy = upload && upload.done < upload.total;

  // done adding, nothing went wrong: the line goes after a moment
  useEffect(() => {
    if (!upload || busy || upload.errors.length) return;
    const t = setTimeout(onClearUpload, 2500);
    return () => clearTimeout(t);
  }, [upload, busy, onClearUpload]);

  return (
    <div>
      <button type="button" onClick={onBack} className="-ml-2 flex min-h-[40px] items-center gap-2 rounded-full px-2 font-display text-[14px] font-semibold text-bark hover:underline">
        <PiArrowLeftBold className="h-4 w-4" aria-hidden="true" />
        All projects
      </button>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <h1 className="min-w-0 font-display text-[28px] font-bold leading-tight text-ink 700:text-[34px]">{p.title.trim() || "New project"}</h1>
        {live && (
          <a
            href={`/projects/${savedOne.slug}`}
            target="_blank"
            rel="noreferrer"
            className="mb-1 flex items-center gap-1.5 font-display text-[14px] font-semibold text-bark underline decoration-oak decoration-2 underline-offset-4"
          >
            See it on the website
            <PiArrowSquareOut className="h-4 w-4" aria-hidden="true" />
          </a>
        )}
      </div>
      {p.check && (
        <Banner tone="info" className="mt-4">
          We wrote this one from your photos. Correct what&apos;s wrong, then switch on <strong className="font-semibold">Details checked</strong>.
        </Banner>
      )}

      {/* a phone: whether it shows comes first */}
      <div className="mt-6 flex flex-col gap-5 1080:grid 1080:grid-cols-[minmax(0,1fr)_320px] 1080:items-start 1080:gap-8">
        <div className="min-w-0 space-y-5">
          <Section title="The job">
            <Field label="Name" htmlFor={`${id}-title`} error={error(`${id}.title`)} count={[p.title.length, LIMITS.title]}>
              <input
                id={`${id}-title`}
                value={p.title}
                maxLength={LIMITS.title + 10}
                placeholder="e.g. Walnut kitchen with an island"
                onChange={(e) => onChange("title", e.target.value)}
                className={`${TEXT} h-11 ${error(`${id}.title`) ? "border-error" : "border-line"}`}
              />
            </Field>
            <Field
              label="Its address on the website"
              htmlFor={`${id}-slug`}
              error={error(`${id}.slug`)}
              hint={savedOne ? "Change it only if you must: links to the old one stop working." : "Made from the name. Change it if you like."}
            >
              <div className={`flex h-11 items-center rounded-[12px] border bg-white pl-3 focus-within:border-bark ${error(`${id}.slug`) ? "border-error" : "border-line"}`}>
                <span className="pointer-events-none shrink-0 text-[15px] text-muted">/projects/</span>
                <input
                  id={`${id}-slug`}
                  value={p.slug}
                  placeholder={slugify(p.title) || "walnut-kitchen"}
                  onChange={(e) => onChange("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))}
                  className="h-full min-w-0 flex-1 bg-transparent pr-3 text-[16px] text-ink outline-none placeholder:text-muted/60"
                />
              </div>
            </Field>
            <Field label="Rooms" error={error(`${id}.services`)} hint="Where it shows: the Projects page's filter, and later each room's page.">
              <div className="flex flex-wrap gap-2">
                {SERVICES.map((s) => {
                  const on = p.services.includes(s.slug);
                  return (
                    <button
                      key={s.slug}
                      type="button"
                      aria-pressed={on}
                      onClick={() => onChange("services", (list) => (on ? list.filter((x) => x !== s.slug) : [...list, s.slug]))}
                      className={`inline-flex h-10 items-center gap-1.5 rounded-full border px-4 font-display text-[14px] font-semibold transition-colors ${
                        on ? "border-bark bg-bark text-cream" : "border-line bg-white text-ink hover:border-bark/50"
                      }`}
                    >
                      {on && <PiCheckBold className="h-3.5 w-3.5" aria-hidden="true" />}
                      {s.one}
                    </button>
                  );
                })}
              </div>
            </Field>
            <div className="grid gap-4 550:grid-cols-[minmax(0,1fr)_140px]">
              <Field label="Place" htmlFor={`${id}-place`} error={error(`${id}.place`)} hint="The town or neighborhood, not the address.">
                <input
                  id={`${id}-place`}
                  list="places"
                  value={p.place}
                  maxLength={LIMITS.place + 10}
                  placeholder="e.g. Studio City"
                  onChange={(e) => onChange("place", e.target.value)}
                  className={`${TEXT} h-11 ${error(`${id}.place`) ? "border-error" : "border-line"}`}
                />
              </Field>
              <Field label="Year" htmlFor={`${id}-year`} error={error(`${id}.year`)}>
                <input
                  id={`${id}-year`}
                  value={p.year}
                  inputMode="numeric"
                  maxLength={4}
                  onChange={(e) => onChange("year", e.target.value.replace(/\D/g, ""))}
                  className={`${TEXT} h-11 tabular-nums ${error(`${id}.year`) ? "border-error" : "border-line"}`}
                />
              </Field>
            </div>
          </Section>

          <Section title="Words">
            <Field label="One line about it" htmlFor={`${id}-summary`} error={error(`${id}.summary`)} count={[p.summary.length, LIMITS.summary]} hint="Under its name, and what Google shows.">
              <input
                id={`${id}-summary`}
                value={p.summary}
                maxLength={LIMITS.summary + 10}
                onChange={(e) => onChange("summary", e.target.value)}
                className={`${TEXT} h-11 ${error(`${id}.summary`) ? "border-error" : "border-line"}`}
              />
            </Field>
            <Field label="The story" htmlFor={`${id}-story`} error={error(`${id}.story`)} count={[p.story.length, LIMITS.story]} hint="What you built and why. An empty line starts a new paragraph.">
              <textarea
                id={`${id}-story`}
                value={p.story}
                rows={7}
                maxLength={LIMITS.story + 10}
                onChange={(e) => onChange("story", e.target.value)}
                className={`${TEXT} resize-y py-2.5 leading-relaxed ${error(`${id}.story`) ? "border-error" : "border-line"}`}
              />
            </Field>
          </Section>

          <Section title="Details">
            <div className="grid gap-4 550:grid-cols-2">
              <Field label="Doors" htmlFor={`${id}-style`}>
                <select
                  id={`${id}-style`}
                  value={p.style}
                  onChange={(e) => onChange("style", e.target.value)}
                  className={`${TEXT} select-arrow h-11 border-line bg-[length:16px] bg-[position:right_12px_center] pr-9`}
                >
                  <option value="">Not shown</option>
                  {STYLES.map((s) => (
                    <option key={s.slug} value={s.slug}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Finish" htmlFor={`${id}-finish`} error={error(`${id}.finish`)}>
                <input
                  id={`${id}-finish`}
                  value={p.finish}
                  maxLength={LIMITS.finish + 10}
                  placeholder="e.g. Walnut veneer"
                  onChange={(e) => onChange("finish", e.target.value)}
                  className={`${TEXT} h-11 ${error(`${id}.finish`) ? "border-error" : "border-line"}`}
                />
              </Field>
            </div>
            <Field label="What we built" htmlFor={`${id}-features`} error={error(`${id}.features`)} hint={`One per line, up to ${LIMITS.features}. e.g. "Waterfall island".`}>
              <textarea
                id={`${id}-features`}
                value={p.features}
                rows={4}
                onChange={(e) => onChange("features", e.target.value)}
                className={`${TEXT} resize-y py-2.5 leading-relaxed ${error(`${id}.features`) ? "border-error" : "border-line"}`}
              />
            </Field>
          </Section>

          <Section
            title="Photos"
            note={`The first is the cover. Up to ${LIMITS.photos}. Each one's location is taken out before it's kept. Describe each photo for people who can't see it.`}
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
                    key={ph.src}
                    ph={ph}
                    n={n}
                    count={p.photos.length}
                    id={id}
                    error={error(`${id}.photos.${n}.alt`)}
                    onAlt={(alt) => onChange("photos", (list) => list.map((x, j) => (j === n ? { ...x, alt } : x)))}
                    onMove={(d) =>
                      onChange("photos", (list) => {
                        const next = [...list];
                        [next[n], next[n + d]] = [next[n + d], next[n]];
                        return next;
                      })
                    }
                    onCover={() => onChange("photos", (list) => [list[n], ...list.filter((_, j) => j !== n)])}
                    onRemove={() => onChange("photos", (list) => list.filter((_, j) => j !== n))}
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
              disabled={busy || p.photos.length >= LIMITS.photos}
              onClick={() => fileRef.current?.click()}
              className="flex h-14 w-full items-center justify-center gap-2 rounded-[14px] border border-dashed border-bark/30 font-display text-[14.5px] font-semibold text-bark transition-colors hover:border-bark hover:bg-white disabled:opacity-50"
            >
              <PiPlusBold className="h-4 w-4" aria-hidden="true" />
              {busy ? `Adding ${upload.done + 1} of ${upload.total}…` : "Add photos"}
            </button>
            {upload && !busy && (
              <div role="status" className="text-[14px] leading-snug">
                {upload.total - upload.errors.length > 0 && upload.total > 0 && (
                  <p className="text-bark">
                    {upload.total - upload.errors.length} {upload.total - upload.errors.length === 1 ? "photo" : "photos"} added. Describe{" "}
                    {upload.total - upload.errors.length === 1 ? "it" : "them"} below the picture, then save.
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

          <button
            type="button"
            onClick={onRemove}
            className="flex min-h-[44px] items-center gap-2 rounded-full px-2 text-[14.5px] font-medium text-muted transition-colors hover:text-error"
          >
            <PiTrash className="h-4 w-4" aria-hidden="true" />
            Delete this project
          </button>
        </div>

        <aside className="space-y-5 max-1080:order-first 1080:sticky 1080:top-[88px]">
          <div className={`${CARD} p-4 700:p-5`}>
            <h2 className="font-display text-[16px] font-bold text-ink">On the website</h2>
            <div className="mt-3 space-y-1">
              <Switch on={p.published} onClick={() => onChange("published", (v) => !v)} label="Shown on the website" hint="Off: kept here, hidden from the website." />
              <Switch on={p.featured} onClick={() => onChange("featured", (v) => !v)} label="Featured" hint="Shown first on its room's and its area's pages." />
              <Switch on={!p.check} onClick={() => onChange("check", (v) => !v)} label="Details checked" hint="Only for you: unchecked ones are marked in the list." />
            </div>
          </div>
          <div className={`${CARD} p-4 max-1080:hidden 700:p-5`}>
            <h2 className="font-display text-[16px] font-bold text-ink">How it looks in the list</h2>
            <div className="mt-3" inert>
              {preview.photos[0] ? (
                <ProjectTile project={{ ...preview, title: preview.title.trim() || "New project" }} variant="row" sizes="320px" />
              ) : (
                <div className="grid aspect-[4/3] place-items-center rounded-[18px] bg-sand text-center text-[14px] text-muted">Add a photo to see it here</div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function PhotoCard({ ph, n, count, id, error, onAlt, onMove, onCover, onRemove }) {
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
        <button
          type="button"
          onClick={onRemove}
          className="ml-auto grid h-9 w-9 place-items-center rounded-full text-muted transition-colors hover:bg-stone hover:text-error"
          aria-label={`Remove photo ${n + 1}`}
        >
          <PiTrash className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <label htmlFor={altId} className="mt-2 block font-display text-[12.5px] font-semibold text-ink">
        What it shows
      </label>
      <textarea
        id={altId}
        value={ph.alt}
        rows={3}
        maxLength={LIMITS.alt + 10}
        placeholder="e.g. A walnut kitchen with a white stone island"
        onChange={(e) => onAlt(e.target.value)}
        className={`${TEXT} mt-1 resize-none py-2 text-[14.5px] leading-snug ${error ? "border-error" : "border-line"}`}
      />
      {error && <p className="mt-1 text-[12.5px] font-medium text-error">{error}</p>}
    </li>
  );
}

function Section({ title, note, children }) {
  return (
    <section className={`${CARD} p-4 700:p-6`}>
      <h2 className="font-display text-[18px] font-bold leading-tight text-ink 700:text-[19px]">{title}</h2>
      {note && <p className="mt-1 max-w-[42em] text-[14px] leading-relaxed text-muted">{note}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

function Field({ label, htmlFor, hint, error, count, children }) {
  const over = count && count[0] > count[1];
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        {htmlFor ? (
          <label htmlFor={htmlFor} className="font-display text-[13.5px] font-semibold text-ink">
            {label}
          </label>
        ) : (
          <p className="font-display text-[13.5px] font-semibold text-ink">{label}</p>
        )}
        {count && <span className={`text-[12.5px] tabular-nums ${over ? "font-semibold text-error" : "text-muted"}`}>{`${count[0]} / ${count[1]}`}</span>}
      </div>
      {hint && <p className="mt-0.5 text-[13.5px] leading-snug text-muted">{hint}</p>}
      <div className="mt-1.5">{children}</div>
      {error && <p className="mt-1 text-[13px] font-medium text-error">{error}</p>}
    </div>
  );
}

function Switch({ on, onClick, label, hint }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={onClick} className="flex w-full items-start gap-3 rounded-[12px] py-2 text-left">
      <span className={`relative mt-0.5 h-6 w-10 shrink-0 rounded-full transition-colors ${on ? "bg-bark" : "bg-sand"}`}>
        <span className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${on ? "translate-x-4" : ""}`} />
      </span>
      <span>
        <span className="block font-display text-[14px] font-semibold text-ink">{label}</span>
        <span className="block text-[13px] leading-snug text-muted">{hint}</span>
      </span>
    </button>
  );
}

function IconButton({ onClick, disabled, label, icon: Icon }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="grid h-9 w-9 place-items-center rounded-full border border-line bg-white text-ink transition-colors hover:border-bark disabled:opacity-30 disabled:hover:border-line"
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
    </button>
  );
}

function Badge({ tone, children }) {
  const look = tone === "error" ? "bg-error/10 text-error" : tone === "oak" ? "bg-oak-soft text-ink" : "bg-stone text-muted";
  return <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-display text-[11.5px] font-semibold ${look}`}>{children}</span>;
}

function InUse() {
  return <span className="rounded-full bg-stone px-3 py-1.5 font-display text-[12.5px] font-semibold text-bark">In use</span>;
}

function LoadButton({ onClick }) {
  return (
    <button type="button" onClick={onClick} className="btn btn-line min-h-[40px] px-4 text-[13.5px]">
      Load
    </button>
  );
}

function Banner({ tone, className = "", children }) {
  const look = tone === "error" ? "border-error/30 bg-error/[0.07]" : "border-oak/40 bg-oak-soft/50";
  return <div className={`rounded-[14px] border px-4 py-3 text-[14.5px] leading-relaxed text-ink ${look} ${className}`}>{children}</div>;
}

function Note({ note }) {
  const color = note.tone === "error" ? "text-error" : note.tone === "ok" ? "text-bark" : "text-ink";
  return (
    <p role={note.tone === "error" ? "alert" : "status"} className={`text-[14px] font-medium leading-snug ${color}`}>
      {note.tone === "ok" && <PiCheckBold className="-mt-0.5 mr-1.5 inline h-4 w-4" aria-hidden="true" />}
      {note.text}
      {note.signIn && (
        <>
          {" "}
          <a href="/admin/login?next=/admin/projects" target="_blank" rel="noreferrer" className="underline decoration-2 underline-offset-4">
            Sign in again
          </a>{" "}
          (in a new tab), then save here.
        </>
      )}
    </p>
  );
}
