"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  PiArmchair,
  PiArrowLeft,
  PiArrowSquareOut,
  PiChatText,
  PiCheckBold,
  PiClipboardText,
  PiCube,
  PiDownloadSimple,
  PiEnvelopeSimple,
  PiFilePdf,
  PiPaperclip,
  PiPencilRuler,
  PiPhone,
  PiTrash,
  PiWarningCircle,
} from "react-icons/pi";
import { WOODS, camera, draw, fitOf } from "@/components/Shop/pieceShapes";
import Dialog from "@/components/UI/Dialog";
import { BEST_TIMES, formatPhone } from "@/lib/fields";
import { NOTE_MAX, STATUSES, fileSize, orderLines, orderTotal } from "@/lib/lead-fields";
import { pieceOf, sizeWords } from "@/lib/shop/custom";
import { SHOP_PATH } from "@/lib/shop/fields";
import { StatusPill, fileUrl, pictureLabel, whatOf, whenLong, whenShort } from "./leadBits";

// One lead (Tigran's email, point 14: "see each customer's request with
// their name, phone, city, 3D design and photos, mark each lead as new,
// called, measured or sold"); the email's link opens it (12-11). Beside it
// (first on a phone): where it stands, how to reach them, his own notes.
// Then their answers, each design they sent (its pictures, every cabinet,
// "Open in the 3D planner"), the files they attached, and other requests
// from the same number.
export default function LeadView({ lead, others }) {
  const router = useRouter();
  const [status, setStatus] = useState(lead.status);
  const [history, setHistory] = useState(lead.history ?? []);
  const [note, setNote] = useState(lead.note ?? "");
  const [savedNote, setSavedNote] = useState(lead.note ?? "");
  const [busy, setBusy] = useState(null); // "status" | "note" | "delete"
  const [problem, setProblem] = useState("");
  const [noteSaved, setNoteSaved] = useState(false);
  const [view, setView] = useState(null); // a picture, large: { src, name, download }
  const [asking, setAsking] = useState(false); // delete: are you sure?

  const send = async (method, body) => {
    const res = await fetch(`/api/admin/leads/${lead.id}`, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "That didn't save. Try again.");
    return data;
  };

  const mark = async (next) => {
    if (next === status || busy) return;
    const before = status;
    setStatus(next);
    setBusy("status");
    setProblem("");
    try {
      const data = await send("PATCH", { status: next });
      setStatus(data.status);
      setHistory(data.history ?? []);
      router.refresh(); // the bar's count of new ones
    } catch (error) {
      setStatus(before);
      setProblem(error.message);
    } finally {
      setBusy(null);
    }
  };

  const saveNote = async () => {
    setBusy("note");
    setProblem("");
    try {
      const data = await send("PATCH", { note });
      setSavedNote(data.note ?? "");
      setNoteSaved(true);
      setTimeout(() => setNoteSaved(false), 2200);
    } catch (error) {
      setProblem(error.message);
    } finally {
      setBusy(null);
    }
  };

  const remove = async () => {
    setBusy("delete");
    setProblem("");
    try {
      await send("DELETE", {});
      router.push("/admin/leads");
      router.refresh();
    } catch (error) {
      setAsking(false);
      setProblem(error.message);
      setBusy(null);
    }
  };

  const designs = lead.designs ?? [];
  const files = lead.files ?? [];
  const what = whatOf(lead) || (designs.length ? designs.at(-1).title : "");
  const source =
    lead.source === "shop"
      ? "An order from the shop"
      : lead.source === "custom"
        ? "A custom piece, from the shop"
        : lead.source === "questions"
        ? designs.length
          ? "From the questions, then the 3D planner"
          : "From the questions"
        : "From the 3D planner";
  const order = lead.order ?? null;
  const lines = orderLines(order);

  return (
    <>
      <Link href="/admin/leads" className="inline-flex items-center gap-1.5 rounded-full text-[14.5px] font-semibold text-muted transition-colors hover:text-ink">
        <PiArrowLeft className="h-4 w-4" aria-hidden="true" />
        All leads
      </Link>

      <header className="mt-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <StatusPill status={status} />
          <p className="text-[14px] text-muted">
            {source} · <time dateTime={lead.createdAt}>{whenLong(lead.createdAt)}</time>
          </p>
        </div>
        <h1 className="mt-2.5 font-display text-[30px] font-bold leading-[1.1] text-ink 700:text-[38px]">{lead.name || "No name"}</h1>
        {what && <p className="mt-1.5 text-[16.5px] text-muted">{what}</p>}
      </header>

      {problem && (
        <p role="alert" className="mt-5 rounded-[14px] border border-error/30 bg-error/[0.07] px-4 py-3 text-[14.5px] font-medium text-error">
          {problem}
        </p>
      )}

      <div className="mt-6 grid gap-5 1080:mt-8 1080:grid-cols-[minmax(0,1fr)_360px] 1080:items-start 1080:gap-7">
        <aside className="grid gap-5 1080:sticky 1080:top-24 1080:order-2">
          <Card title="Where it stands">
            <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Where it stands">
              {STATUSES.map((s) => {
                const on = s.id === status;
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => mark(s.id)}
                    disabled={busy === "status"}
                    className={`rounded-[14px] border px-3.5 py-2.5 text-left transition-colors ${
                      on ? "border-bark bg-bark text-cream" : "border-line bg-white text-ink hover:border-bark/40"
                    }`}
                  >
                    <span className="flex items-center gap-2 font-display text-[15px] font-semibold">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.dot }} aria-hidden="true" />
                      {s.label}
                    </span>
                    <span className={`mt-0.5 block text-[12.5px] leading-snug ${on ? "text-cream/70" : "text-muted"}`}>{s.hint}</span>
                  </button>
                );
              })}
            </div>
            {history.length > 1 && (
              <ol className="mt-4 grid gap-1 border-t border-line pt-3 text-[13.5px] text-muted">
                {[...history]
                  .reverse()
                  .slice(0, 6)
                  .map((h, i) => (
                    <li key={h.at + i} className="flex justify-between gap-3">
                      <span className="font-semibold text-ink">{STATUSES.find((s) => s.id === h.status)?.label ?? h.status}</span>
                      <time dateTime={h.at} suppressHydrationWarning>
                        {whenShort(h.at)}
                      </time>
                    </li>
                  ))}
              </ol>
            )}
          </Card>

          <Card title="Contact">
            {lead.phone && <p className="font-display text-[24px] font-bold tabular-nums leading-tight text-ink">{formatPhone(lead.phone)}</p>}
            <div className="mt-3.5 grid grid-cols-3 gap-2">
              {lead.phone && <Reach href={`tel:+1${lead.phone}`} icon={PiPhone} label="Call" />}
              {lead.phone && <Reach href={`sms:+1${lead.phone}`} icon={PiChatText} label="Text" />}
              {lead.email && <Reach href={`mailto:${lead.email}`} icon={PiEnvelopeSimple} label="Email" />}
            </div>
            <dl className="mt-4 grid gap-2.5 border-t border-line pt-4 text-[14.5px]">
              {lead.email && <Fact label="Email" value={<span className="break-all">{lead.email}</span>} />}
              <Fact label="Where" value={[lead.city, lead.zip].filter(Boolean).join(", ") || "Not given"} />
              <Fact label="Best time" value={bestOf(lead.best)} />
            </dl>
          </Card>

          <Card title="Your notes" line="Only you see these.">
            <label htmlFor="lead-note" className="sr-only">
              Your notes
            </label>
            <textarea
              id="lead-note"
              rows={4}
              value={note}
              maxLength={NOTE_MAX}
              onChange={(e) => setNote(e.target.value)}
              placeholder="What you talked about, the measure date, the quote…"
              className="block w-full resize-y rounded-[14px] border border-line bg-white px-4 py-3 text-[15.5px] leading-relaxed text-ink outline-none transition-[border-color,box-shadow] placeholder:text-muted/60 focus:border-bark focus:shadow-[0_0_0_3px_rgb(75_60_48/0.15)]"
            />
            <div className="mt-2.5 flex items-center gap-3">
              <button type="button" onClick={saveNote} disabled={note === savedNote || busy === "note"} className="btn btn-bark btn-sm disabled:opacity-50">
                {busy === "note" ? "Saving…" : "Save notes"}
              </button>
              {noteSaved && (
                <span className="flex items-center gap-1 text-[14px] font-medium text-bark" role="status">
                  <PiCheckBold className="h-4 w-4" aria-hidden="true" />
                  Saved
                </span>
              )}
            </div>
          </Card>

          <button
            type="button"
            onClick={() => setAsking(true)}
            className="flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-[14.5px] font-semibold text-error transition-colors hover:bg-error/[0.07] 1080:justify-start"
          >
            <PiTrash className="h-[18px] w-[18px]" aria-hidden="true" />
            Delete this lead
          </button>
        </aside>

        <div className="grid min-w-0 gap-5 1080:order-1">
          {order && (
            <Section icon={PiArmchair} title="Their order" aside="Nothing was charged: call them to confirm it">
              {/* each piece of the bag (one before 12-23), then what it all came to */}
              <ol className="grid gap-5">
                {lines.map((o, i) => (
                  <li key={i} className={i ? "border-t border-line pt-5" : ""}>
                    <dl className="grid grid-cols-2 gap-x-5 gap-y-4 700:grid-cols-3">
                      <Fact stacked label={lines.length > 1 ? `Piece ${i + 1}` : "Piece"} value={o.piece} />
                      <Fact stacked label="Size" value={`${o.size} (${o.dims})`} className="col-span-2 700:col-span-1" />
                      <Fact stacked label="How many" value={o.qty} />
                      {(o.picks ?? []).map((p) => (
                        <Fact key={p.label} stacked label={p.label} value={p.value} />
                      ))}
                      <Fact stacked label="Price shown" value={o.qty > 1 ? `${usd(o.total)} (${usd(o.each)} each)` : usd(o.total)} />
                    </dl>
                    {o.query && (
                      <a
                        href={`${SHOP_PATH}/${o.slug}?${o.query}`}
                        target="_blank"
                        rel="noopener"
                        className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-4 py-2 text-[14px] font-semibold text-ink transition-colors hover:border-bark hover:bg-bark hover:text-cream"
                      >
                        See it as they picked it
                        <PiArrowSquareOut className="h-4 w-4" aria-hidden="true" />
                      </a>
                    )}
                  </li>
                ))}
              </ol>
              {lines.length > 1 && (
                <p className="mt-5 flex items-baseline justify-between gap-4 border-t border-line pt-4 font-display text-[15px] font-semibold text-ink">
                  <span>The whole order</span>
                  <span className="tabular-nums">{usd(orderTotal(order))}</span>
                </p>
              )}
              {lead.notes && (
                <div className="mt-5 border-t border-line pt-4">
                  <p className="font-display text-[12.5px] font-semibold text-muted">Their notes</p>
                  <p className="mt-1 whitespace-pre-line text-[15.5px] leading-relaxed text-ink">{lead.notes}</p>
                </div>
              )}
            </Section>
          )}

          {lead.custom && (
            <Section icon={PiPencilRuler} title="Their piece" aside="No price was shown: call them with one">
              {/* the sentence they made in the shop's form, the piece as they saw it drawn, its answers */}
              <p className="text-pretty font-title text-[22px] leading-snug text-ink 700:text-[24px]">{lead.custom.sentence}</p>
              <div className="mt-4 grid gap-4 border-t border-line pt-4 700:grid-cols-[200px_minmax(0,1fr)] 700:items-center">
                <PieceDrawing custom={lead.custom} />
                <dl className="grid grid-cols-2 gap-x-5 gap-y-4">
                  <Fact stacked label="Piece" value={lead.custom.pieceName} />
                  <Fact stacked label="Wood" value={lead.custom.woodName} />
                  <Fact stacked label="Room" value={lead.custom.roomName} />
                  <Fact stacked label="Size" value={sizeWords(lead.custom.size)} />
                </dl>
              </div>
              {lead.notes && (
                <div className="mt-5 border-t border-line pt-4">
                  <p className="font-display text-[12.5px] font-semibold text-muted">Their notes</p>
                  <p className="mt-1 whitespace-pre-line text-[15.5px] leading-relaxed text-ink">{lead.notes}</p>
                </div>
              )}
            </Section>
          )}

          {lead.source === "questions" && (
            <Section icon={PiClipboardText} title="Their answers">
              <dl className="grid grid-cols-2 gap-x-5 gap-y-4 700:grid-cols-4">
                <Fact stacked label="Room" value={lead.project?.room || "Not said"} />
                <Fact stacked label="Door style" value={lead.project?.style || "Not said"} />
                <Fact stacked label="Finish" value={lead.project?.finish || "Not said"} />
                <Fact stacked label="To start" value={lead.project?.when || "Not said"} />
              </dl>
              {lead.notes && (
                <div className="mt-5 border-t border-line pt-4">
                  <p className="font-display text-[12.5px] font-semibold text-muted">Their notes</p>
                  <p className="mt-1 whitespace-pre-line text-[15.5px] leading-relaxed text-ink">{lead.notes}</p>
                </div>
              )}
            </Section>
          )}

          {designs.map((d, i) => (
            <Design key={d.at + i} lead={lead} d={d} n={i + 1} of={designs.length} onView={setView} />
          ))}

          {files.length > 0 && (
            <Section icon={PiPaperclip} title="Their files" aside={`${files.length} ${files.length === 1 ? "file" : "files"}`}>
              <ul className="grid grid-cols-2 gap-3 550:grid-cols-3 900:grid-cols-4">
                {files.map((f) => (
                  <li key={f.id} className="min-w-0">
                    {f.mime === "application/pdf" ? (
                      <a
                        href={fileUrl(lead.id, f.id)}
                        target="_blank"
                        rel="noreferrer"
                        className="grid aspect-[4/3] w-full place-items-center rounded-[12px] border border-line bg-stone text-bark transition-colors hover:border-bark/40"
                        aria-label={`Open ${f.name}`}
                      >
                        <PiFilePdf className="h-10 w-10" aria-hidden="true" />
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setView({ src: fileUrl(lead.id, f.id), name: f.name, download: fileUrl(lead.id, f.id, true) })}
                        className="block aspect-[4/3] w-full overflow-hidden rounded-[12px] border border-line bg-stone"
                        aria-label={`See ${f.name} larger`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={fileUrl(lead.id, f.id)} alt="" loading="lazy" className="h-full w-full object-cover" />
                      </button>
                    )}
                    <div className="mt-1.5 flex items-start gap-1.5">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13.5px] font-medium text-ink">{f.name}</p>
                        <p className="text-[12.5px] text-muted">{fileSize(f.bytes)}</p>
                      </div>
                      <a
                        href={fileUrl(lead.id, f.id, true)}
                        className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-stone hover:text-ink"
                        aria-label={`Download ${f.name}`}
                      >
                        <PiDownloadSimple className="h-[18px] w-[18px]" aria-hidden="true" />
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {others.length > 0 && (
            <Section title="Also from this number">
              <ul className="grid gap-2">
                {others.map((o) => (
                  <li key={o.id}>
                    <Link
                      href={`/admin/leads/${o.id}`}
                      className="flex items-center gap-3 rounded-[12px] border border-line bg-white px-3.5 py-2.5 text-[14.5px] transition-colors hover:border-bark/40"
                    >
                      <StatusPill status={o.status} />
                      <span className="min-w-0 flex-1 truncate text-ink">{whatOf(o) || o.design?.title || "Request"}</span>
                      <time className="shrink-0 text-muted" dateTime={o.createdAt} suppressHydrationWarning>
                        {whenShort(o.createdAt)}
                      </time>
                    </Link>
                  </li>
                ))}
              </ul>
            </Section>
          )}
        </div>
      </div>

      <Dialog open={Boolean(view)} onClose={() => setView(null)} labelId="lead-picture" size="xl">
        {view && (
          <div className="p-3 550:p-5">
            <p id="lead-picture" className="pr-12 pt-1 font-display text-[15px] font-semibold text-ink 550:pt-0">
              {view.name}
            </p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={view.src} alt={view.name} className="mt-3 max-h-[72vh] w-full rounded-[12px] bg-stone object-contain" />
            <div className="mt-3 flex flex-wrap gap-2">
              <a href={view.src} target="_blank" rel="noreferrer" className="btn btn-line btn-sm">
                <PiArrowSquareOut className="h-4 w-4" aria-hidden="true" />
                Full size
              </a>
              <a href={view.download} className="btn btn-line btn-sm">
                <PiDownloadSimple className="h-4 w-4" aria-hidden="true" />
                Download
              </a>
            </div>
          </div>
        )}
      </Dialog>

      <Dialog open={asking} onClose={() => busy !== "delete" && setAsking(false)} labelId="lead-delete">
        <div className="px-5 pb-7 pt-8 550:px-8">
          <h2 id="lead-delete" className="pr-10 font-display text-[24px] font-bold leading-tight text-ink">
            Delete this lead?
          </h2>
          <p className="mt-2 text-[15.5px] leading-relaxed text-muted">
            {lead.name || "This"}&apos;s request goes for good, with their design and files. Only for spam or a request sent twice.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" onClick={remove} disabled={busy === "delete"} className="btn btn-sm bg-error text-white hover:bg-error/90">
              {busy === "delete" ? "Deleting…" : "Delete it"}
            </button>
            <button type="button" onClick={() => setAsking(false)} disabled={busy === "delete"} className="btn btn-line btn-sm">
              Keep it
            </button>
          </div>
        </div>
      </Dialog>
    </>
  );
}

// one design they sent: its pictures, what's in it, open it in the planner
function Design({ lead, d, n, of, onView }) {
  const pictures = d.images ?? [];
  const main = pictures.find((p) => p.file === d.thumb) ?? pictures[0];
  const rest = pictures.filter((p) => p !== main);
  const items = d.items ?? [];
  const sentWith = d.contact && ["name", "phone", "email"].some((k) => d.contact[k] && d.contact[k] !== lead[k]) ? d.contact : null;
  const show = (p) => onView({ src: fileUrl(lead.id, p.file), name: pictureLabel(p.name), download: fileUrl(lead.id, p.file, true) });
  return (
    <Section icon={PiCube} title={of > 1 ? `Their 3D design (${n} of ${of})` : "Their 3D design"} aside={<time dateTime={d.at}>Sent {whenLong(d.at)}</time>}>
      {main && (
        <button type="button" onClick={() => show(main)} className="block w-full overflow-hidden rounded-[14px] border border-line bg-stone" aria-label={`See the ${pictureLabel(main.name)} larger`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={fileUrl(lead.id, main.file)} alt={`Their design: ${pictureLabel(main.name)}`} className="aspect-[16/10] w-full object-cover" />
        </button>
      )}
      {rest.length > 0 && (
        <ul className="mt-2.5 grid grid-cols-3 gap-2.5 700:grid-cols-4">
          {rest.map((p) => (
            <li key={p.file}>
              <button type="button" onClick={() => show(p)} className="block w-full overflow-hidden rounded-[10px] border border-line bg-stone" aria-label={`See the ${pictureLabel(p.name)} larger`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={fileUrl(lead.id, p.file)} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
              </button>
              <p className="mt-1 text-[13px] text-muted">{pictureLabel(p.name)}</p>
            </li>
          ))}
        </ul>
      )}

      {d.data && (
        <div className="mt-4 flex flex-wrap gap-2">
          <a href={`/design?lead=${lead.id}&file=${d.data}`} target="_blank" rel="noreferrer" className="btn btn-bark btn-sm">
            <PiCube className="h-[18px] w-[18px]" aria-hidden="true" />
            Open in the 3D planner
          </a>
          <a href={fileUrl(lead.id, d.data, true)} className="btn btn-line btn-sm">
            <PiDownloadSimple className="h-[18px] w-[18px]" aria-hidden="true" />
            Design file
          </a>
        </div>
      )}

      <dl className="mt-5 grid grid-cols-2 gap-x-5 gap-y-4 border-t border-line pt-4 700:grid-cols-4">
        <Fact stacked label="Room" value={d.type || "Not said"} />
        <Fact stacked label="Style" value={d.style || "Not said"} />
        <Fact stacked label="Ceiling" value={d.ceiling || "Not said"} />
        <Fact stacked label="Estimate they saw" value={d.estimate || "None (no cabinets yet)"} />
        {(d.walls ?? []).length > 0 && (
          <Fact
            stacked
            className="col-span-2 700:col-span-4"
            label="Walls"
            value={[...d.walls.map((w) => `${w.name} ${w.length}${w.open ? " (open)" : ""}`), ...(d.islands ?? []).map((l) => `Island ${l}`)].join(" · ")}
          />
        )}
      </dl>

      {(d.overlaps ?? []).length > 0 && (
        <div className="mt-4 rounded-[14px] border border-error/30 bg-error/[0.07] px-4 py-3 text-[14.5px] leading-relaxed text-ink">
          <p className="flex items-center gap-1.5 font-semibold text-error">
            <PiWarningCircle className="h-[18px] w-[18px]" aria-hidden="true" />
            Sent with these overlapping (red in the pictures)
          </p>
          <ul className="mt-1 list-disc pl-5">
            {d.overlaps.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-5">
        <p className="font-display text-[14px] font-semibold text-ink">
          {items.length ? `Cabinets and appliances (${items.length})` : "No cabinets placed yet"}
        </p>
        {items.length > 0 && (
          <div className="mt-2 overflow-hidden rounded-[12px] border border-line">
            <table className="w-full text-left text-[14px]">
              <thead className="bg-stone text-[12.5px] text-muted">
                <tr>
                  <th className="px-3 py-2 font-semibold">#</th>
                  <th className="px-3 py-2 font-semibold">What</th>
                  <th className="hidden px-3 py-2 font-semibold 550:table-cell">Wall</th>
                  <th className="px-3 py-2 text-right font-semibold">W × H × D</th>
                </tr>
              </thead>
              <tbody>
                {items.map((c, i) => (
                  <tr key={i} className="border-t border-line align-top">
                    <td className="px-3 py-2 tabular-nums text-muted">{c.n}</td>
                    <td className="px-3 py-2 text-ink">
                      {c.name}
                      <span className="block text-[12.5px] text-muted 550:hidden">{c.wall}</span>
                    </td>
                    <td className="hidden px-3 py-2 text-muted 550:table-cell">{c.wall}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums text-ink">
                      {c.w} × {c.h} × {c.d}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {(d.openings ?? []).length > 0 && (
        <p className="mt-4 text-[14px] leading-relaxed text-muted">
          <span className="font-semibold text-ink">Windows and doors: </span>
          {d.openings.map((o) => `${o.kind} on ${o.wall}, ${o.w} × ${o.h}`).join(" · ")}
        </p>
      )}
      {d.notes && (
        <div className="mt-4 border-t border-line pt-4">
          <p className="font-display text-[12.5px] font-semibold text-muted">Their notes with it</p>
          <p className="mt-1 whitespace-pre-line text-[15.5px] leading-relaxed text-ink">{d.notes}</p>
        </div>
      )}
      {sentWith && (
        <p className="mt-4 text-[14px] text-muted">
          <span className="font-semibold text-ink">Sent with these details: </span>
          {[sentWith.name, sentWith.phone && formatPhone(sentWith.phone), sentWith.email].filter(Boolean).join(" · ")}
        </p>
      )}
    </Section>
  );
}

const usd = (n) => `$${Math.round(Number(n) || 0).toLocaleString("en-US")}`;

const bestOf = (value) => {
  const t = BEST_TIMES.find((b) => b.value === value);
  return t ? `${t.label} (${t.hint})` : "Any time";
};

function Card({ title, line, children }) {
  return (
    <section className="rounded-[20px] border border-line bg-paper p-4 550:p-5">
      <h2 className="font-display text-[16px] font-bold text-ink">{title}</h2>
      {line && <p className="mt-0.5 text-[13.5px] text-muted">{line}</p>}
      <div className="mt-3.5">{children}</div>
    </section>
  );
}

// a piece of their own, drawn as the form drew it (Shop/pieceShapes): at
// the size they gave, or its usual one
function PieceDrawing({ custom }) {
  const p = pieceOf(custom.piece);
  if (!p) return null;
  const size = custom.size ?? { W: p.W, D: p.D, H: p.H };
  const base = p.type === "vanity" ? 12 : 0;
  const cam = camera({ ppi: fitOf({ ...size, H: size.H + base }, 200, 150), cx: 100, floor: 128, mid: 24 });
  const parts = draw(p.type, size, (WOODS[custom.wood] ?? WOODS.unsure).rgb, cam).flat();
  return (
    <svg viewBox="0 0 200 150" className="h-auto w-full max-w-[260px] rounded-[14px] bg-stone" aria-hidden="true">
      {parts.map((x, k) => (
        <path key={k} d={x.d} fill={x.fill} stroke={x.stroke} strokeWidth="0.6" strokeLinejoin="round" />
      ))}
    </svg>
  );
}

function Section({ icon: Icon, title, aside, children }) {
  return (
    <section className="rounded-[20px] border border-line bg-paper p-4 550:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="flex items-center gap-2 font-display text-[19px] font-bold text-ink 700:text-[20px]">
          {Icon && <Icon className="h-5 w-5 text-bark" aria-hidden="true" />}
          {title}
        </h2>
        {aside && <p className="text-[13.5px] text-muted">{aside}</p>}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Fact({ label, value, stacked = false, className = "" }) {
  if (stacked) {
    return (
      <div className={`min-w-0 ${className}`}>
        <dt className="font-display text-[12.5px] font-semibold text-muted">{label}</dt>
        <dd className="mt-0.5 text-[15px] text-ink">{value}</dd>
      </div>
    );
  }
  return (
    <div className="flex gap-3">
      <dt className="w-[78px] shrink-0 text-muted">{label}</dt>
      <dd className="min-w-0 text-ink">{value}</dd>
    </div>
  );
}

function Reach({ href, icon: Icon, label }) {
  return (
    <a
      href={href}
      className="flex flex-col items-center gap-1 rounded-[14px] border border-line bg-white py-2.5 text-[13.5px] font-semibold text-ink transition-colors hover:border-bark hover:bg-bark hover:text-cream"
    >
      <Icon className="h-5 w-5" aria-hidden="true" />
      {label}
    </a>
  );
}
