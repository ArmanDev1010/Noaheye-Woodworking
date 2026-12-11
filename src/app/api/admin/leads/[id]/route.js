import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/admin";
import { NOTE_MAX, STATUSES, isLeadId } from "@/lib/lead-fields";
import { deleteLead, updateLead } from "@/lib/lead-store";
import { NoStore } from "@/lib/store";

export const dynamic = "force-dynamic";

// A lead (lib/lead-store), changed from its page in the admin:
//   PATCH { status?, note? }  where it is (new, called, measured, sold),
//                             his own notes → { status, history, note }
//   DELETE                    the lead and everything that came with it

const failed = (error, what) => {
  if (error instanceof NoStore) return NextResponse.json({ error: error.message }, { status: 503 });
  console.error(`[admin/leads] couldn't ${what}`, error);
  return NextResponse.json({ error: "That didn't save. Try again in a moment." }, { status: 500 });
};

export async function PATCH(req, { params }) {
  const denied = await guardAdmin(req, { change: true });
  if (denied) return denied;
  const { id } = await params;
  if (!isLeadId(id)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  const change = {};
  if (body?.status !== undefined) {
    if (!STATUSES.some((s) => s.id === body.status)) return NextResponse.json({ error: "Bad request" }, { status: 400 });
    change.status = body.status;
  }
  if (body?.note !== undefined) {
    if (typeof body.note !== "string" || body.note.length > NOTE_MAX) {
      return NextResponse.json({ error: `Notes can be ${NOTE_MAX} characters at most.` }, { status: 400 });
    }
    change.note = body.note;
  }
  try {
    const lead = await updateLead(id, change);
    if (!lead) return NextResponse.json({ error: "This lead isn't there anymore." }, { status: 404 });
    return NextResponse.json({ status: lead.status, history: lead.history, note: lead.note }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return failed(error, "change a lead");
  }
}

export async function DELETE(req, { params }) {
  const denied = await guardAdmin(req, { change: true });
  if (denied) return denied;
  const { id } = await params;
  if (!isLeadId(id)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  try {
    await deleteLead(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return failed(error, "delete a lead");
  }
}
