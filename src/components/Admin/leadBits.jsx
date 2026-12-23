import { orderLines, statusOf } from "@/lib/lead-fields";
import { fmt } from "@/lib/shop/fields";

// What the leads' list and a lead's page share.

const TZ = "America/Los_Angeles";
const dayOf = (d) => d.toLocaleDateString("en-CA", { timeZone: TZ });
const timeOf = (d) => d.toLocaleTimeString("en-US", { timeZone: TZ, hour: "numeric", minute: "2-digit" });

// "Today, 3:42 PM", "Yesterday, 9:05 AM", "Dec 9, 3:42 PM", "Dec 9, 2025"
export function whenShort(iso) {
  const d = new Date(iso);
  const now = new Date();
  const day = dayOf(d);
  if (day === dayOf(now)) return `Today, ${timeOf(d)}`;
  if (day === dayOf(new Date(now.getTime() - 864e5))) return `Yesterday, ${timeOf(d)}`;
  const sameYear = day.slice(0, 4) === dayOf(now).slice(0, 4);
  const date = d.toLocaleDateString("en-US", { timeZone: TZ, month: "short", day: "numeric", ...(sameYear ? {} : { year: "numeric" }) });
  return sameYear ? `${date}, ${timeOf(d)}` : date;
}

// "Dec 11, 2026, 3:42 PM"
export const whenLong = (iso) =>
  new Date(iso).toLocaleString("en-US", { timeZone: TZ, month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });

// what they asked for, in a line: their answers, an order from the shop, a
// piece of their own, else their design
export function whatOf(lead) {
  const c = lead.custom;
  if (c) return `Custom: ${c.pieceName}, ${c.woodName.toLowerCase()}${c.size ? `, ${fmt(c.size.W)} × ${fmt(c.size.D)} × ${fmt(c.size.H)} in` : ""}`;
  const lines = orderLines(lead.order);
  const o = lines[0];
  if (o && lines.length > 1) return `Order: ${lines.map((l) => `${l.qty > 1 ? `${l.qty} × ` : ""}${l.piece}`).join(", ")}`;
  if (o) return `Order: ${o.qty > 1 ? `${o.qty} × ` : ""}${o.piece}, ${o.size}${o.picks?.[0] ? ` · ${o.picks[0].value}` : ""}`;
  const p = lead.project;
  const answers = p ? [p.room, p.style, p.finish].filter(Boolean).join(" · ") : "";
  return answers || (lead.source === "questions" ? "Project request" : "");
}

export function StatusPill({ status, className = "" }) {
  const s = statusOf(status);
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-0.5 text-[12.5px] font-semibold text-ink ${className}`}>
      <span className="h-2 w-2 rounded-full" style={{ background: s.dot }} aria-hidden="true" />
      {s.label}
    </span>
  );
}

// a design's picture by its name: "plan" → "Plan", "wall-a" → "Wall A", "3d" → "3D view"
export const pictureLabel = (name) =>
  name === "3d" ? "3D view" : name === "plan" ? "Plan" : name.replace(/-/g, " ").replace(/\b([a-z])/g, (c) => c.toUpperCase());

export const fileUrl = (leadId, fileId, download = false) => `/api/admin/leads/${leadId}/files/${fileId}${download ? "?download=1" : ""}`;
