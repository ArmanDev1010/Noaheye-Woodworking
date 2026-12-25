import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { BEST_TIMES, formatPhone } from "@/lib/fields";
import { orderLines, orderTotal } from "@/lib/lead-fields";
import { sizeWords } from "@/lib/shop/custom";

// Whether requests are emailed (lib/mail). Off until Tigran says where they
// should go and the email account is set: with DELIVER off, a request is
// checked as usual and written to the server's log, and the visitor goes
// on as if sent. Turn it on only when the user asks.
export const DELIVER = false;

// The request comes first (the form's fifth step), so it's in even if they
// stop there; a design drawn after it joins it. The first reply carries
// this reference and the planner's "Send" brings it back: it names the
// request (its lead's id in the admin, lib/lead-store, when it was kept),
// is signed with a key only the server has, and lasts a day, so a design
// joins only a request the form itself made, and the files they attach
// (app/api/request/files) go only on their own lead. (LeTara's and Vista's.)
const LIFETIME_MS = 24 * 60 * 60 * 1000;

const key = () =>
  createHash("sha256")
    .update(`noaheye-lead-ref:${process.env.EMAIL_PASS || "not-delivering"}`)
    .digest();

const sign = (body) => createHmac("sha256", key()).update(body).digest("base64url");

export function createLeadRef(lead) {
  const body = Buffer.from(JSON.stringify({ ...lead, at: Date.now() })).toString("base64url");
  return `${body}.${sign(body)}`;
}

// The request a reference names, or null if it's forged, mangled or too old.
export function readLeadRef(ref) {
  if (typeof ref !== "string" || ref.length > 3000) return null;
  const [body, signature] = ref.split(".");
  if (!body || !signature) return null;
  const expected = Buffer.from(sign(body));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const lead = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    return Date.now() - lead.at < LIFETIME_MS ? lead : null;
  } catch {
    return null;
  }
}

const line = (label, value) => (value ? `${label}: ${value}` : null);
const usd = (n) => `$${Math.round(n).toLocaleString("en-US")}`;

// The request in words: the email's body (and the log while DELIVER is
// off). `design` is the planner's summary (its bridge), cleaned by the API
// route; `files` are the attachments' names; `link` opens the lead in the
// admin (12-11, the user: "when the email gets to him there is a link…
// it would open that lead"); `attaching` is how many files of their own
// they're sending after it (they go on the lead).
export function leadText(lead, design, files = [], { link = null, attaching = 0 } = {}) {
  const best = BEST_TIMES.find((t) => t.value === lead.best);
  const lines = [
    lead.kind === "shop"
      ? "An order from the website's shop (nothing was charged: call them to confirm it)"
      : lead.kind === "custom"
      ? "A custom piece asked for in the website's shop (no price was shown: call them with one)"
      : lead.kind === "design"
      ? lead.joined
        ? "A design from the 3D planner, for this request (sent earlier from the website)"
        : "A design sent from the website's 3D planner"
      : "A project request from the website",
    link ? `Open it in the admin: ${link}` : null,
    attaching > 0
      ? `They're attaching ${attaching} ${attaching === 1 ? "file" : "files"} (photos or plans): ${attaching === 1 ? "it's" : "they're"} on the lead in the admin.`
      : null,
    "",
    line("Name", lead.name),
    line("Phone", formatPhone(lead.phone)),
    line("Email", lead.email),
    line("Best time to call", best && `${best.label} (${best.hint})`),
    ...(lead.order
      ? [
          ...orderLines(lead.order).flatMap((o, i, all) => [
            line(all.length > 1 ? `Piece ${i + 1}` : "Order", `${o.qty > 1 ? `${o.qty} × ` : ""}${o.piece}, ${o.size} (${o.dims})`),
            ...(o.picks ?? []).map((p) => line(p.label, p.value)),
            line("Price shown", o.qty > 1 ? `${usd(o.each)} each, ${usd(o.total)} in all` : usd(o.total)),
          ]),
          line("Order total", `${usd(orderTotal(lead.order))}${orderLines(lead.order).some((o) => o.cabinet) ? ", before delivery and installation (to quote)" : ", delivery included"}`),
        ]
      : []),
    ...(lead.custom
      ? [
          line("Their piece", lead.custom.sentence),
          line("Piece", lead.custom.pieceName),
          line("Wood", lead.custom.woodName),
          line("Room", lead.custom.roomName),
          line("Size", sizeWords(lead.custom.size)),
        ]
      : []),
    line("Project", lead.project),
    line("Door style", lead.style),
    line("Finish", lead.finish),
    line("Where", [lead.city, lead.zip].filter(Boolean).join(", ")),
    line("When", lead.when),
    line("Notes", lead.notes),
  ];

  if (design) {
    lines.push("", `Design: ${[design.type, design.style, design.ceiling && `${design.ceiling} ceiling`].filter(Boolean).join(" · ")}`);
    if (design.estimate) lines.push(`Estimate shown in the planner: ${design.estimate}`);
    if (design.walls.length) {
      lines.push(`Walls: ${design.walls.map((w) => `${w.name} ${w.length}${w.open ? " (open)" : ""}`).join(", ")}`);
    }
    if (design.islands.length) lines.push(`Islands: ${design.islands.join(", ")} long`);
    lines.push("", design.items.length ? `Cabinets and appliances (${design.items.length}):` : "No cabinets placed yet.");
    design.items.forEach((c) => lines.push(`  #${c.n} ${c.name} · ${c.wall} · ${c.w} W × ${c.h} H × ${c.d} D`));
    if (design.openings.length) {
      lines.push("", "Windows and doors:");
      design.openings.forEach((o) => lines.push(`  ${o.kind} on ${o.wall}, ${o.w} × ${o.h}`));
    }
    if (design.overlaps?.length) {
      lines.push("", "Sent with these overlapping (shown in red in the pictures):");
      design.overlaps.forEach((t) => lines.push(`  ${t}`));
    }
  }

  if (files.length) lines.push("", `Attached: ${files.join(", ")}`);
  if (files.includes("design.json")) {
    lines.push("design.json opens this exact design in the planner: go to /design?import=1 and choose the file.");
  }
  lines.push("", `Sent ${lead.at} (Los Angeles time)`);
  return lines.filter((l) => l !== null).join("\n");
}
