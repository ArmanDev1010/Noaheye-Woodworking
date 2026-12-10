import { readPhoto } from "@/lib/media";

// The photos added in the admin (lib/media): /media/<fingerprint>.jpg. A
// name never changes what it holds, so browsers and the host keep it for
// good.
export async function GET(_req, { params }) {
  const { file } = await params;
  const m = /^([a-f0-9]{24})\.jpg$/.exec(file);
  let bytes = null;
  if (m) {
    try {
      bytes = await readPhoto(m[1]);
    } catch (error) {
      console.error("[media] couldn't read a photo", error);
      return new Response("Not available", { status: 503, headers: { "Cache-Control": "no-store" } });
    }
  }
  if (!bytes) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  return new Response(bytes, {
    headers: {
      "Content-Type": "image/jpeg",
      "Content-Length": String(bytes.length),
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
