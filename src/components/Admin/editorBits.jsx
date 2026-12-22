"use client";

import { PiCheckBold } from "react-icons/pi";

// What the admin's editors share (the projects, the shop): the cards, the
// fields and their labels, switches, small round buttons, badges, the save
// bar's note, and a photo made ready in the browser before it's sent.

export const CARD = "rounded-[20px] border border-line bg-paper";
export const TEXT =
  "block w-full rounded-[12px] border bg-white px-3 text-[16px] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-muted/60 focus:border-bark focus:shadow-[0_0_0_3px_rgb(75_60_48/0.15)]";

export const when = (iso) =>
  new Date(iso).toLocaleString("en-US", {
    timeZone: "America/Los_Angeles",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

// a photo from his computer or phone, made a JPEG in the browser (the host
// takes 4.5 MB a request; a phone's photo is more): 2400px at most, or a
// square `square` px wide cut from its middle (a material's swatch)
export async function shrink(file, { square = 0 } = {}) {
  let bitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("this photo can't be opened here. Save it as a JPEG first (an iPhone's HEIC photos open on the iPhone itself).");
  }
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (square) {
    const side = Math.min(bitmap.width, bitmap.height);
    const out = Math.min(square, side);
    canvas.width = out;
    canvas.height = out;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, out, out);
    ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, out, out);
  } else {
    const scale = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  }
  bitmap.close?.();
  return canvas.toDataURL("image/jpeg", 0.88);
}

// sent to the server, which makes it again without its location → { src, w, h }
export async function uploadPhoto(file, options) {
  const image = await shrink(file, options);
  const res = await fetch("/api/admin/photos", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image }) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(res.status === 401 ? "you've been signed out. Sign in again in a new tab, then add it again." : data.error || "it couldn't be added. Try again.");
  return data;
}

export function Section({ title, note, children, id }) {
  return (
    <section id={id} className={`${CARD} scroll-mt-24 p-4 700:p-6`}>
      <h2 className="font-display text-[18px] font-bold leading-tight text-ink 700:text-[19px]">{title}</h2>
      {note && <p className="mt-1 max-w-[42em] text-[14px] leading-relaxed text-muted">{note}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

export function Field({ label, htmlFor, hint, error, count, children }) {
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

export function Switch({ on, onClick, label, hint }) {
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

export function IconButton({ onClick, disabled, label, icon: Icon, tone }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-white transition-colors disabled:opacity-30 disabled:hover:border-line ${
        tone === "danger" ? "text-muted hover:border-error/50 hover:text-error" : "text-ink hover:border-bark"
      }`}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
    </button>
  );
}

export function Badge({ tone, children }) {
  const look = tone === "error" ? "bg-error/10 text-error" : tone === "oak" ? "bg-oak-soft text-ink" : "bg-stone text-muted";
  return <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-display text-[11.5px] font-semibold ${look}`}>{children}</span>;
}

export function InUse() {
  return <span className="rounded-full bg-stone px-3 py-1.5 font-display text-[12.5px] font-semibold text-bark">In use</span>;
}

export function LoadButton({ onClick }) {
  return (
    <button type="button" onClick={onClick} className="btn btn-line min-h-[40px] px-4 text-[13.5px]">
      Load
    </button>
  );
}

export function Banner({ tone, className = "", children }) {
  const look = tone === "error" ? "border-error/30 bg-error/[0.07]" : "border-oak/40 bg-oak-soft/50";
  return <div className={`rounded-[14px] border px-4 py-3 text-[14.5px] leading-relaxed text-ink ${look} ${className}`}>{children}</div>;
}

export function Note({ note, next = "/admin" }) {
  const color = note.tone === "error" ? "text-error" : note.tone === "ok" ? "text-bark" : "text-ink";
  return (
    <p role={note.tone === "error" ? "alert" : "status"} className={`text-[14px] font-medium leading-snug ${color}`}>
      {note.tone === "ok" && <PiCheckBold className="-mt-0.5 mr-1.5 inline h-4 w-4" aria-hidden="true" />}
      {note.text}
      {note.signIn && (
        <>
          {" "}
          <a href={`/admin/login?next=${next}`} target="_blank" rel="noreferrer" className="underline decoration-2 underline-offset-4">
            Sign in again
          </a>{" "}
          (in a new tab), then save here.
        </>
      )}
    </p>
  );
}
