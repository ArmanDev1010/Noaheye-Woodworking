// Leads (Tigran's email, point 14: "see each customer's request… mark each
// lead as new, called, measured or sold"): what the browser and the server
// both need. No storage here (lib/lead-store, server only).

// where a lead is, in his words; `dot` marks it in the lists
export const STATUSES = [
  { id: "new", label: "New", hint: "Not called yet", dot: "#c98a2b" },
  { id: "called", label: "Called", hint: "Talked to them", dot: "#5f86ad" },
  { id: "measured", label: "Measured", hint: "Measured at their home", dot: "#8a6236" },
  { id: "sold", label: "Sold", hint: "The job is ours", dot: "#4d7f4a" },
];
export const statusOf = (id) => STATUSES.find((s) => s.id === id) ?? STATUSES[0];

export const NOTE_MAX = 4000;

// a lead's address in the admin
export const isLeadId = (v) => typeof v === "string" && /^[A-Za-z0-9_-]{12}$/.test(v);
export const isFileId = (v) => typeof v === "string" && /^[a-f0-9]{24}$/.test(v);

// What customers may attach to a request (the questions' last step and the
// planner's Send): photos of the room, a plan, a sketch. Photos are made
// smaller in the browser first (lib/attach-client), PDFs go as they are;
// each in its own request, under the host's 4.5 MB a request.
export const ATTACH = {
  most: 8, // files a request
  bytes: 4 * 1024 * 1024, // a file, as sent
  photoSide: 2400, // px, the longer side
  accept: "image/jpeg,image/png,image/webp,image/heic,image/heif,application/pdf,.heic,.heif,.pdf",
};

// a shop order's lines: { lines, total } since 12-23 (the bag), one piece
// before it (its own fields at the top level); and what it comes to
export const orderLines = (order) => (!order ? [] : Array.isArray(order.lines) ? order.lines : [order]);
export const orderTotal = (order) => orderLines(order).reduce((n, l) => n + (l.total ?? 0), 0);

export const fileSize = (n) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
