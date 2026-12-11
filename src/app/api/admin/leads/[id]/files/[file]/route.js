import { guardAdmin } from "@/lib/admin";
import { isFileId, isLeadId } from "@/lib/lead-fields";
import { readLead, readLeadFile } from "@/lib/lead-store";

export const dynamic = "force-dynamic";

// A picture or file of a lead (its design's pictures and data, the files
// they attached), for the admin only: the middleware and this route both
// ask. ?download=1 saves it under its name; design.json always does.
// Photos and pictures open in the browser, inert (CSP sandbox); a PDF opens
// in the browser's own viewer.
export async function GET(req, { params }) {
  const denied = await guardAdmin(req);
  if (denied) return denied;
  const { id, file } = await params;
  let found = null;
  if (isLeadId(id) && isFileId(file)) {
    try {
      found = await readLeadFile(await readLead(id), file);
    } catch (error) {
      console.error("[admin/leads] couldn't read a file", error);
      return new Response("Not available", { status: 503, headers: { "Cache-Control": "no-store" } });
    }
  }
  if (!found) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });

  const download = new URL(req.url).searchParams.has("download") || found.mime === "application/json";
  const ascii = found.name.replace(/[^\x20-\x7e]/g, "_").replace(/["\\]/g, "_");
  const headers = {
    "Content-Type": found.mime,
    "Content-Length": String(found.bytes.length),
    "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(found.name)}`,
    // a file never changes under its id; kept by his browser only
    "Cache-Control": "private, max-age=86400",
    "X-Content-Type-Options": "nosniff",
  };
  if (found.mime !== "application/pdf") headers["Content-Security-Policy"] = "sandbox; default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'";
  return new Response(found.bytes, { headers });
}
