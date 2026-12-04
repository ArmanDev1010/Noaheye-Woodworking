import { BEST_TIMES, formatPhone } from "@/lib/fields";

// Whether requests are emailed (lib/mail). Off until Tigran says where they
// should go and the email account is set: with DELIVER off, a request is
// checked as usual and written to the server's log, and the visitor sees
// the thank-you. Turn it on only when the user asks.
export const DELIVER = false;

const line = (label, value) => (value ? `${label}: ${value}` : null);

// The request in words: the email's body (and the log line while DELIVER
// is off). `design` is the designer's summary (its bridge), cleaned by the
// API route; `files` are the attachments' names.
export function leadText(lead, design, files = []) {
  const best = BEST_TIMES.find((t) => t.value === lead.best)?.label;
  const lines = [
    lead.kind === "design" ? "A design sent from the website's 3D designer" : "A free measure request from the website",
    "",
    line("Name", lead.name),
    line("Phone", formatPhone(lead.phone)),
    line("Email", lead.email),
    line("ZIP code", lead.zip),
    line("Project", lead.project),
    line("Best time to call", best),
    line("Notes", lead.notes),
  ];

  if (design) {
    lines.push("", `Design: ${[design.type, design.style, design.ceiling && `${design.ceiling} ceiling`].filter(Boolean).join(" · ")}`);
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
  }

  if (files.length) lines.push("", `Attached: ${files.join(", ")}`);
  if (files.includes("design.json")) {
    lines.push("design.json opens this exact design in the designer: go to /design?import=1 and choose the file.");
  }
  lines.push("", `Sent ${lead.at} (Los Angeles time)`);
  return lines.filter((l) => l !== null).join("\n");
}
