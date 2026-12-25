import { NextResponse } from "next/server";
import { FINISHES, ROOMS, STYLES, WHEN, titleOf } from "@/data/start";
import { BEST_TIMES, checkContact, checkPlace, checkZip, digitsOf } from "@/lib/fields";
import { townOf } from "@/lib/zip-towns";
import { ATTACH, isLeadId } from "@/lib/lead-fields";
import { addDesign, createLead, readLead } from "@/lib/lead-store";
import { DELIVER, createLeadRef, leadText, readLeadRef } from "@/lib/leads";
import { emailConfigured, sendShopEmail } from "@/lib/mail";
import { getPrices } from "@/lib/prices";
import { estimate, money } from "@/lib/pricing/estimate";
import { configFrom, describe, inch, priceOf as cabinetPrice, queryOf as cabinetQuery } from "@/lib/cabinets/pricing";
import { shownCabinetById } from "@/lib/cabinets/server";
import { getShop } from "@/lib/shop";
import { checkCustom } from "@/lib/shop/custom";
import { QTY_MAX, colorOf, dims, pickOf, priceOf, queryOf, shownItems, sizeLabel, sizeOf } from "@/lib/shop/fields";
import { materialWords } from "@/lib/pricing/fields";
import { BASE_URL } from "@/lib/seo";
import { storeKind } from "@/lib/store";

// Two kinds of request:
//   "project"  the "Start your project" form (Start/*): the answers and how
//              to reach them; the reply carries a reference (lib/leads).
//   "design"   a design sent from the 3D planner (app/design): its summary,
//              its data (design.json, which opens it again in the planner)
//              and its pictures (the plan, the walls, the 3D view), with
//              its own name, phone, email, city and ZIP (always asked); with
//              the reference of a request made a moment ago, the email says
//              it belongs to that request.
//   "shop"     an order from the shop's bag (Shop/BagDialog; one piece
//              from 12-22, the bag's lines since 12-23): each piece, its
//              size, color, other choices and how many, priced here again
//              from the shop's own catalog (lib/shop), and how to reach them
//              (the ZIP's town looked up); nothing is charged, we call.
//   "custom"   a piece of their own (Shop/CustomDialog, 12-23): which piece,
//              its wood, its room and its size (or none: sized when we
//              talk), as the sentence they made; no price, we call with it.
// Checked here as the forms check them, then kept as a lead in the admin
// (lib/lead-store; a design with a request's reference joins that lead),
// then emailed with a link to it; while DELIVER is off, written to the
// server's log instead. The reply's reference names the lead, for the files
// they attach (app/api/request/files: each on its own, after this).

const cut = (v, n) => String(v ?? "").trim().slice(0, n);
const MAX_IMAGES = 8;
const MAX_IMAGE_BYTES = 1_500_000;
const MAX_DESIGN_CHARS = 400_000;
const MAX_LINES = 12; // the bag's (lib/bag)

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
  let earlier = null;
  if (body.kind === "design") {
    const errors = { ...checkContact(body), ...checkPlace(body) };
    if (Object.keys(errors).length) return NextResponse.json({ error: "Please check the highlighted fields.", errors }, { status: 400 });
    // a request's reference: the design belongs to that request
    earlier = readLeadRef(body.ref);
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
  } else if (body.kind === "shop") {
    const errors = { ...checkContact(body), ...checkZip(body) };
    if (Object.keys(errors).length) return NextResponse.json({ error: "Please check the highlighted fields.", errors }, { status: 400 });
    // the bag's lines (one piece, the way it came before the bag): only
    // pieces that are shown, picked only in their own ways
    const asked = Array.isArray(body.lines) ? body.lines : [body];
    if (!asked.length || asked.length > MAX_LINES) return NextResponse.json({ error: "Your bag can't be sent as it is. Please call us." }, { status: 400 });
    const pieces = shownItems(await getShop());
    const lines = [];
    for (const l of asked) {
      // a cabinet (12-25): its picks arrive as the page's address, made safe and priced again here
      if (l?.cabinet) {
        const cab = shownCabinetById(l.item);
        const cfg = cab ? configFrom(cab, String(l.query ?? "")) : null;
        const qty = Number(l.qty);
        const each = cfg ? (cabinetPrice(cab.table, cfg)?.price ?? null) : null;
        if (each == null || !Number.isInteger(qty) || qty < 1 || qty > QTY_MAX) {
          return NextResponse.json({ error: `${cab ? `The ${cab.name.toLowerCase()}` : "A cabinet in your bag"} can't be ordered as it's picked. Please check your bag, or call us.` }, { status: 400 });
        }
        lines.push(orderOfCabinet(cab, cfg, qty, each));
        continue;
      }
      const item = pieces.find((i) => i.id === l?.item) ?? null;
      const given = l?.choices && typeof l.choices === "object" ? l.choices : {};
      const valid =
        item &&
        item.sizes.some((s) => s.id === l.size) &&
        (!item.colors.length || item.colors.some((c) => c.id === l.color)) &&
        item.options.every((g) => g.choices.some((c) => c.id === given[g.id]));
      const pick = valid ? pickOf(item, { size: l.size, color: l.color, choices: given }) : null;
      const qty = Number(l?.qty);
      const each = pick ? priceOf(item, pick) : null;
      if (each == null || !Number.isInteger(qty) || qty < 1 || qty > QTY_MAX) {
        return NextResponse.json({ error: `${item ? `The ${item.name.toLowerCase()}` : "A piece in your bag"} can't be ordered as it's picked. Please check your bag, or call us.` }, { status: 400 });
      }
      lines.push(orderOf(item, pick, qty, each));
    }
    lead = {
      kind: "shop",
      name: cut(body.name, 120),
      phone: digitsOf(body.phone),
      email: cut(body.email, 160),
      best: null,
      city: townOf(body.zip) || "",
      zip: cut(body.zip, 10),
      notes: cut(body.notes, 2000),
      order: { lines, total: lines.reduce((n, l) => n + l.total, 0) },
      at: at(),
    };
  } else if (body.kind === "custom") {
    const { errors: asked, custom } = checkCustom(body);
    const errors = { ...asked, ...checkContact(body), ...checkZip(body) };
    if (Object.keys(errors).length) return NextResponse.json({ error: "Please check the highlighted fields.", errors }, { status: 400 });
    lead = {
      kind: "custom",
      name: cut(body.name, 120),
      phone: digitsOf(body.phone),
      email: cut(body.email, 160),
      best: null,
      city: townOf(body.zip) || "",
      zip: cut(body.zip, 10),
      notes: cut(body.notes, 2000),
      custom,
      at: at(),
    };
  } else {
    // (since 12-16 the questions ask the ZIP alone: its town is looked up)
    const errors = { ...checkContact(body), ...checkZip(body) };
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
      city: cut(body.city, 80) || townOf(body.zip) || "",
      zip: cut(body.zip, 10),
      when: titleOf(WHEN, known(WHEN, body.when)),
      notes: cut(body.notes, 2000),
      at: at(),
    };
  }

  let design = null;
  let data = null;
  const attachments = [];
  if (lead.kind === "design" && body.design) {
    design = readSummary(body.design.summary);
    // the estimate they saw, worked out again here from what it went by
    const prices = await getPrices();
    const e = estimate(body.design.price, prices);
    if (design && e.count) design.estimate = `${money(e.low)} – ${money(e.high)} (${materialWords(prices, e.box, e.doors)})`;
    attachments.push(...readImages(body.design.images));
    const json = JSON.stringify(body.design.room ?? null);
    if (json !== "null" && json.length <= MAX_DESIGN_CHARS) {
      data = json;
      attachments.push({ filename: "design.json", content: json });
    }
  }

  // kept as a lead in the admin, unless there's nowhere to keep it (a host
  // with no database: then it's only emailed)
  const contact = { name: lead.name, phone: lead.phone, email: lead.email, city: lead.city, zip: lead.zip, best: lead.best };
  let id = null;
  if (storeKind() !== "none") {
    try {
      if (lead.kind === "shop") {
        id = (await createLead({ source: "shop", ...contact, project: null, order: lead.order, notes: lead.notes })).id;
      } else if (lead.kind === "custom") {
        id = (await createLead({ source: "custom", ...contact, project: null, custom: lead.custom, notes: lead.notes })).id;
      } else if (lead.kind === "project") {
        id = (
          await createLead({
            source: "questions",
            ...contact,
            project: { room: lead.project, style: lead.style, finish: lead.finish, when: lead.when },
            notes: lead.notes,
          })
        ).id;
      } else {
        const joins = isLeadId(earlier?.id) && (await readLead(earlier.id)) ? earlier.id : null;
        id = joins ?? (await createLead({ source: "planner", ...contact, project: null, notes: "" })).id;
        const images = attachments
          .filter((a) => a.filename !== "design.json")
          .map((a) => ({ name: a.filename.replace(/^\d+-|\.(jpg|png)$/g, ""), mime: a.filename.endsWith(".png") ? "image/png" : "image/jpeg", bytes: a.content }));
        const title = design ? `${design.type || "Room"} · ${design.items.length} ${design.items.length === 1 ? "cabinet" : "cabinets"}` : "Room";
        await addDesign(id, { ...(design ?? {}), title, notes: lead.notes, contact }, images, data);
      }
    } catch (error) {
      console.error("[request] couldn't keep it as a lead (it's still emailed):", error);
    }
  }

  const attaching = id ? Math.min(ATTACH.most, Math.max(0, Math.floor(Number(body.attaching) || 0))) : 0;
  const text = leadText(
    lead,
    design,
    attachments.map((a) => a.filename),
    { link: id ? `${BASE_URL}/admin/leads/${id}` : null, attaching },
  );
  const who = `${lead.name}${lead.project ? ` · ${lead.project}` : lead.order ? ` · ${lead.order.lines?.[0]?.piece ?? lead.order.piece}` : lead.custom ? ` · ${lead.custom.pieceName}` : ""}`;
  const subject =
    lead.kind === "design" ? `New design: ${who}` : lead.kind === "shop" ? `New order: ${who}` : lead.kind === "custom" ? `New custom piece: ${who}` : `New project: ${who}`;
  // the reference names the request (its lead) for the design that may
  // follow it and the files they attach; `attach`: files can be kept
  const ref = createLeadRef({ id, name: lead.name, phone: lead.phone, email: lead.email, best: lead.best, project: lead.project });
  const reply = { ok: true, ref, attach: Boolean(id), city: lead.city || null, ...(lead.order ? { total: lead.order.total } : {}) };

  if (!DELIVER) {
    console.log(`[request] delivery off; this would be emailed:\n${subject}\n\n${text}\n`);
    return NextResponse.json(reply);
  }

  if (!emailConfigured()) {
    console.error("[request] DELIVER is on but the email isn't set up (EMAIL_USER, EMAIL_PASS, RECEIVER_EMAIL)");
    if (id) return NextResponse.json(reply);
    return NextResponse.json({ error: "We couldn't send it right now. Please call us instead." }, { status: 503 });
  }

  try {
    await sendShopEmail({
      subject,
      heading:
        lead.kind === "design"
          ? "A design from the website"
          : lead.kind === "shop"
            ? "An order from the website's shop"
            : lead.kind === "custom"
              ? "A custom piece asked for in the website's shop"
              : "A project request from the website",
      text,
      replyTo: lead.email,
      attachments,
    });
  } catch (error) {
    console.error("[request] email failed:", error);
    // it's kept in the admin: say it's in rather than have them send it twice
    if (id) return NextResponse.json(reply);
    return NextResponse.json({ error: "We couldn't send it right now. Please try again." }, { status: 502 });
  }
  return NextResponse.json(reply);
}

// a cabinet's line (12-25): everything a cabinet needs to be placed, in words:
// the panel by name and code, the grain, the inside color, the hardware and the
// exact size
function orderOfCabinet(cab, cfg, qty, each) {
  const d = describe(cab, cfg);
  return {
    item: cab.id,
    cabinet: true,
    slug: cab.slug,
    piece: cab.name,
    size: `${inch(cfg.w)} × ${inch(cfg.h)} × ${inch(cfg.d)} in`,
    dims: `width × box height × depth, on ${cab.legs}″ legs`,
    picks: [
      { label: "Panel", value: d.panel },
      { label: "Grain", value: d.grain },
      { label: "Inside", value: d.inside },
      { label: "Hardware", value: d.hardware },
    ],
    query: cabinetQuery(cfg, qty),
    qty,
    each,
    total: each * qty,
  };
}

// a line of a shop order as it's kept on the lead: what it was and how it
// was picked in words (the catalog may change later), and the address that
// opens it again as picked. The lead's order is { lines, total } since
// 12-23; one piece before it (lib/lead-fields orderLines reads both).
function orderOf(item, pick, qty, each) {
  const size = sizeOf(item, pick);
  const color = colorOf(item, pick);
  const picks = [];
  if (color) picks.push({ label: "Finish", value: color.name });
  for (const g of item.options) picks.push({ label: g.name, value: g.choices.find((c) => c.id === pick.choices[g.id])?.name ?? "" });
  return { item: item.id, slug: item.slug, piece: item.name, size: sizeLabel(size).replace(/\u00a0/g, " "), dims: dims(size).replace(/\u00a0/g, " "), picks, query: queryOf(item, pick, qty), qty, each, total: each * qty };
}
