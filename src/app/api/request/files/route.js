import { NextResponse } from "next/server";
import { ATTACH, isLeadId } from "@/lib/lead-fields";
import { LeadGone, NotAFile, TooManyFiles, addAttachment } from "@/lib/lead-store";
import { readLeadRef } from "@/lib/leads";
import { NoStore } from "@/lib/store";

export const dynamic = "force-dynamic";

// POST one file they attached to a request (the questions' last step, the
// planner's Send), right after the request went in: the body is the file
// itself (a photo made a JPEG in the browser, or a PDF), headers
//   x-lead-ref   the request's reference (its reply's): the file goes only
//                on that lead, for a day
//   x-file-name  its name, URI-encoded
// Photos are made again on the server without their location (lib/lead-store).
const TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

export async function POST(req) {
  const ref = readLeadRef(req.headers.get("x-lead-ref"));
  if (!ref || !isLeadId(ref.id)) {
    return NextResponse.json({ error: "This request can't take files anymore. Send them to us by text instead." }, { status: 403 });
  }
  const mime = (req.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
  if (!TYPES.includes(mime)) return NextResponse.json({ error: "Send photos (JPEG or PNG) or a PDF." }, { status: 415 });
  if (Number(req.headers.get("content-length") || 0) > ATTACH.bytes + 1024) {
    return NextResponse.json({ error: "This file is larger than 4 MB." }, { status: 413 });
  }
  const bytes = Buffer.from(await req.arrayBuffer());
  if (!bytes.length) return NextResponse.json({ error: "This file is empty." }, { status: 400 });
  if (bytes.length > ATTACH.bytes) return NextResponse.json({ error: "This file is larger than 4 MB." }, { status: 413 });

  let name = "";
  try {
    name = decodeURIComponent(req.headers.get("x-file-name") || "");
  } catch {
    name = "";
  }

  try {
    const file = await addAttachment(ref.id, { name, mime, bytes });
    return NextResponse.json({ ok: true, id: file.id });
  } catch (error) {
    if (error instanceof TooManyFiles) return NextResponse.json({ error: error.message }, { status: 409 });
    if (error instanceof NotAFile) return NextResponse.json({ error: error.message }, { status: 400 });
    if (error instanceof LeadGone) return NextResponse.json({ error: error.message }, { status: 404 });
    if (error instanceof NoStore) return NextResponse.json({ error: "Files can't be kept right now. Send them to us by text instead." }, { status: 503 });
    console.error("[request/files] couldn't keep a file", error);
    return NextResponse.json({ error: "This file couldn't be sent. Try again." }, { status: 500 });
  }
}
