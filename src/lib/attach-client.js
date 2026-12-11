import { ATTACH } from "@/lib/lead-fields";

// The files customers attach to a request (UI/NotesBox), in the browser:
// a photo is made a JPEG of 2400px at most (a phone's photo is 3–12 MB; the
// host takes 4.5 MB a request), a PDF goes as it is. They're sent one by
// one after the request went in, with its reference (app/api/request/files).

let next = 0;

// a picked file → an item for the list: { key, name, size, mime, blob, preview, error }
export async function prepareFile(file) {
  const key = `f${++next}`;
  const pdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
  if (pdf) {
    if (file.size > ATTACH.bytes) return { key, name: file.name, error: "is larger than 4 MB" };
    return { key, name: file.name, size: file.size, mime: "application/pdf", blob: file, preview: null };
  }
  let bitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    return { key, name: file.name, error: "can't be opened here. Save it as a JPEG first" };
  }
  const scale = Math.min(1, ATTACH.photoSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  let blob = null;
  for (const q of [0.86, 0.72, 0.6]) {
    blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", q));
    if (blob && blob.size <= ATTACH.bytes) break;
  }
  if (!blob || blob.size > ATTACH.bytes) return { key, name: file.name, error: "is too large" };
  return { key, name: file.name.replace(/\.[a-z0-9]{2,5}$/i, "") + ".jpg", size: blob.size, mime: "image/jpeg", blob, preview: URL.createObjectURL(blob) };
}

export const forget = (item) => item?.preview && URL.revokeObjectURL(item.preview);

// the ready ones sent with the request's reference → how many didn't go
export async function sendFiles(ref, items, onEach = () => {}) {
  const ready = items.filter((i) => i.blob && !i.error);
  let failed = 0;
  for (let n = 0; n < ready.length; n++) {
    onEach(n + 1, ready.length);
    let ok = false;
    for (let attempt = 0; attempt < 2 && !ok; attempt++) {
      try {
        const res = await fetch("/api/request/files", {
          method: "POST",
          headers: { "Content-Type": ready[n].mime, "x-lead-ref": ref, "x-file-name": encodeURIComponent(ready[n].name) },
          body: ready[n].blob,
        });
        ok = res.ok;
        // a refusal (too large, not a photo, too many) won't change on a second try
        if (!ok && res.status < 500) break;
      } catch {
        ok = false;
      }
    }
    if (!ok) failed++;
  }
  return failed;
}
