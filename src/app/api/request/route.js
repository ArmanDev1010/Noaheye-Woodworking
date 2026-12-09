import { NextResponse } from "next/server";
import { FINISHES, ROOMS, STYLES, WHEN, titleOf } from "@/data/start";
import { BEST_TIMES, checkContact, checkPlace, digitsOf } from "@/lib/fields";
import { DELIVER, createLeadRef, leadText, readLeadRef } from "@/lib/leads";
import { emailConfigured, sendShopEmail } from "@/lib/mail";
import { getPrices } from "@/lib/prices";
import { estimate, money } from "@/lib/pricing/estimate";
import { materialWords } from "@/lib/pricing/fields";

// Two kinds of request:
//   "project"  the "Start your project" form (Start/*): the answers and how
//              to reach them; the reply carries a reference (lib/leads).
//   "design"   a design sent from the 3D planner (app/design): its summary,
//              its data (design.json, which opens it again in the planner)
//              and its pictures (the plan, the walls, the 3D view), with
//              its own name, phone, email, city and ZIP (always asked); with
//              the reference of a request made a moment ago, the email says
//              it belongs to that request.
// Checked here as the forms check them; while DELIVER is off, written to
// the server's log instead of emailed.

const cut = (v, n) => String(v ?? "").trim().slice(0, n);
const MAX_IMAGES = 8;
const MAX_IMAGE_BYTES = 1_500_000;
const MAX_DESIGN_CHARS = 400_000;

function readImages(list) {
  if (!Array.isArray(list)) return [];
  return list.slice(0, MAX_IMAGES).flatMap((img, i) => {
    const m = /^data:image\/(jpeg|png);base64,([A-Za-z0-9+/=]+)$/.exec(String(img?.url ?? ""));
    if (!m) return [];
    const content = Buffer.from(m[2], "base64");
    if (!content.length || content.length > MAX_IMAGE_BYTES) return [];
    const name = cut(img.name, 40).toLowerCase().replace(/[^a-z0-9-]/g, "-") || `view-${i + 1}`;
    return [{ filename: `${String(i + 1).padStart(2, "0")}-${name}.${m[1] === "png" ? "png" : "jpg"}`, content }];
  });
}

function readSummary(s) {
  if (!s || typeof s !== "object") return null;
  const list = (v, max) => (Array.isArray(v) ? v.slice(0, max) : []);
  return {
    type: cut(s.type, 40),
    style: cut(s.style, 40),
    ceiling: cut(s.ceiling, 20),
    walls: list(s.walls, 40).map((w) => ({ name: cut(w?.name, 40), length: cut(w?.length, 20), open: w?.open === true })),
    islands: list(s.islands, 10).map((l) => cut(l, 20)),
    items: list(s.items, 200).map((c) => ({
      n: Number(c?.n) || 0,
      name: cut(c?.name, 60),
      wall: cut(c?.wall, 40),
      w: cut(c?.w, 20),
      h: cut(c?.h, 20),
      d: cut(c?.d, 20),
    })),
    openings: list(s.openings, 40).map((o) => ({ kind: cut(o?.kind, 20), wall: cut(o?.wall, 40), w: cut(o?.w, 20), h: cut(o?.h, 20) })),
    // what still overlaps in the drawing, in the planner's words
    overlaps: list(s.overlaps, 20).map((t) => cut(t, 160)).filter(Boolean),
  };
}

const known = (list, slug) => (list.some((o) => o.slug === slug) ? slug : null);
const at = () => new Date().toLocaleString("en-US", { timeZone: "America/Los_Angeles" });

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }

  // the honeypot: only bots fill it; answer as if it went through
  if (body.website) return NextResponse.json({ ok: true, ref: null });

  let lead;
  if (body.kind === "design") {
    const errors = { ...checkContact(body), ...checkPlace(body) };
    if (Object.keys(errors).length) return NextResponse.json({ error: "Please check the highlighted fields.", errors }, { status: 400 });
    // a request's reference: the design belongs to that request
    const earlier = readLeadRef(body.ref);
    lead = {
      kind: "design",
      joined: Boolean(earlier),
      project: earlier?.project ?? null,
      name: cut(body.name, 120),
      phone: digitsOf(body.phone),
      email: cut(body.email, 160),
      city: cut(body.city, 80),
      zip: cut(body.zip, 10),
      best: BEST_TIMES.some((t) => t.value === body.best) ? body.best : null,
      notes: cut(body.notes, 2000),
      at: at(),
    };
  } else {
    const errors = { ...checkPlace(body), ...checkContact(body) };
    if (Object.keys(errors).length) return NextResponse.json({ error: "Please check the highlighted fields.", errors }, { status: 400 });
    lead = {
      kind: "project",
      name: cut(body.name, 120),
      phone: digitsOf(body.phone),
      email: cut(body.email, 160),
      best: BEST_TIMES.some((t) => t.value === body.best) ? body.best : null,
      project: titleOf(ROOMS, known(ROOMS, body.room)),
      style: titleOf(STYLES, known(STYLES, body.style)),
      finish: titleOf(FINISHES, known(FINISHES, body.finish)),
      city: cut(body.city, 80),
      zip: cut(body.zip, 10),
      when: titleOf(WHEN, known(WHEN, body.when)),
      notes: cut(body.notes, 2000),
      at: at(),
    };
  }

  let design = null;
  const attachments = [];
  if (lead.kind === "design" && body.design) {
    design = readSummary(body.design.summary);
    // the estimate they saw, worked out again here from what it went by
    const prices = await getPrices();
    const e = estimate(body.design.price, prices);
    if (design && e.count) design.estimate = `${money(e.low)} – ${money(e.high)} (${materialWords(prices, e.box, e.doors)})`;
    attachments.push(...readImages(body.design.images));
    const data = JSON.stringify(body.design.room ?? null);
    if (data !== "null" && data.length <= MAX_DESIGN_CHARS) attachments.push({ filename: "design.json", content: data });
  }

  const text = leadText(lead, design, attachments.map((a) => a.filename));
  const who = `${lead.name}${lead.project ? ` · ${lead.project}` : ""}`;
  const subject = lead.kind === "design" ? `New design: ${who}` : `New project: ${who}`;
  // the reference names the request for the design that may follow it
  const ref =
    lead.kind === "project"
      ? createLeadRef({ name: lead.name, phone: lead.phone, email: lead.email, best: lead.best, project: lead.project })
      : null;

  if (!DELIVER) {
    console.log(`[request] delivery off; this would be emailed:\n${subject}\n\n${text}\n`);
    return NextResponse.json({ ok: true, ref });
  }

  if (!emailConfigured()) {
    console.error("[request] DELIVER is on but the email isn't set up (EMAIL_USER, EMAIL_PASS, RECEIVER_EMAIL)");
    return NextResponse.json({ error: "We couldn't send it right now. Please call us instead." }, { status: 503 });
  }

  try {
    await sendShopEmail({
      subject,
      heading: lead.kind === "design" ? "A design from the website" : "A project request from the website",
      text,
      replyTo: lead.email,
      attachments,
    });
  } catch (error) {
    console.error("[request] email failed:", error);
    return NextResponse.json({ error: "We couldn't send it right now. Please try again." }, { status: 502 });
  }
  return NextResponse.json({ ok: true, ref });
}
