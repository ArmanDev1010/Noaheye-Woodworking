import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { ATTACH, NOTE_MAX, STATUSES, isFileId, isLeadId } from "@/lib/lead-fields";
import { db, NoStore, storeKind } from "@/lib/store";

// The leads (Tigran's email, point 14; the user, 12-11: "when submitting a
// request those leads would appear in the admin panel"): every request from
// the website, kept where the admin's settings are (lib/store): Postgres
// (tables noaheye_leads and noaheye_lead_files, made on first use), or
// .data/leads on this computer; on a host with neither, nothing is kept and
// requests only come by email.
//
// A lead: who they are, what they asked for (the questions), the designs
// they sent from the planner (its summary, its pictures, its data), the
// files they attached, its status (lib/lead-fields) with when it changed,
// and Tigran's own notes. The pictures and files are kept apart from it,
// private: only the admin serves them (app/api/admin/leads). Photos they
// attach are made again here (upright, sRGB, 2400px at most) with nothing
// else in them: a phone's photo says where it was taken (their home).
// Server only.

const DIR = path.join(process.cwd(), ".data", "leads");
const HISTORY = 50;

export class LeadGone extends Error {
  constructor() {
    super("This request isn't there anymore.");
  }
}
export class TooManyFiles extends Error {
  constructor() {
    super(`That's as many files as one request takes (${ATTACH.most}).`);
  }
}
export class NotAFile extends Error {
  constructor() {
    super("This file can't be read. Send photos (JPEG or PNG) or a PDF.");
  }
}

const parsed = (v) => {
  if (typeof v !== "string") return v;
  try {
    return JSON.parse(v);
  } catch {
    return null;
  }
};

// ── Postgres ──
let tables = null;
async function sqlReady() {
  const sql = await db();
  tables ??= (async () => {
    await sql`create table if not exists noaheye_leads (id text primary key, created_at timestamptz not null default now(), data jsonb not null)`;
    await sql`create table if not exists noaheye_lead_files (id text primary key, lead_id text not null, mime text not null, bytes bytea not null, created_at timestamptz not null default now())`;
    await sql`create index if not exists noaheye_lead_files_lead on noaheye_lead_files (lead_id)`;
  })().catch((error) => {
    tables = null;
    throw error;
  });
  await tables;
  return sql;
}

// ── the files on this computer ──
const jsonPath = (id) => path.join(DIR, `${id}.json`);
const EXT = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "application/pdf": "pdf", "application/json": "json" };
const bytesPath = (id, fileId, mime) => path.join(DIR, id, `${fileId}.${EXT[mime] ?? "bin"}`);

async function readJson(id) {
  try {
    return JSON.parse(await fs.readFile(jsonPath(id), "utf8"));
  } catch {
    return null;
  }
}
async function writeJson(lead) {
  await fs.mkdir(DIR, { recursive: true });
  const tmp = `${jsonPath(lead.id)}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(lead, null, 1));
  await fs.rename(tmp, jsonPath(lead.id));
}
// one change at a time to a lead's file
const queues = new Map();
function serial(id, job) {
  const run = (queues.get(id) ?? Promise.resolve()).then(job, job);
  queues.set(
    id,
    run.catch(() => {}),
  );
  return run;
}

function kindOrThrow() {
  const kind = storeKind();
  if (kind === "none") throw new NoStore();
  return kind;
}

// a lead changed by `change` (which may throw to leave it as it was) → the
// lead as saved, or null if there's no such lead
async function mutate(id, change) {
  if (!isLeadId(id)) return null;
  const kind = kindOrThrow();
  if (kind === "file") {
    return serial(id, async () => {
      const lead = await readJson(id);
      if (!lead) return null;
      const next = change(lead);
      await writeJson(next);
      return next;
    });
  }
  const sql = await sqlReady();
  return sql.begin(async (tx) => {
    const [row] = await tx`select data from noaheye_leads where id = ${id} for update`;
    if (!row) return null;
    const next = change(parsed(row.data));
    await tx`update noaheye_leads set data = ${sql.json(next)} where id = ${id}`;
    return next;
  });
}

// the bytes of a picture or file, kept apart from the lead → its id
async function putBytes(leadId, bytes, mime) {
  const kind = kindOrThrow();
  const fileId = crypto.randomBytes(12).toString("hex");
  if (kind === "file") {
    await fs.mkdir(path.join(DIR, leadId), { recursive: true });
    await fs.writeFile(bytesPath(leadId, fileId, mime), bytes);
  } else {
    const sql = await sqlReady();
    await sql`insert into noaheye_lead_files (id, lead_id, mime, bytes) values (${fileId}, ${leadId}, ${mime}, ${bytes})`;
  }
  return fileId;
}

async function dropBytes(leadId, fileId, mime) {
  if (storeKind() === "file") {
    await fs.rm(bytesPath(leadId, fileId, mime), { force: true });
    return;
  }
  // (a tag written as `await (await sqlReady())` came out of the build as a
  // call on the promise: the bytes stayed)
  const sql = await sqlReady();
  await sql`delete from noaheye_lead_files where id = ${fileId} and lead_id = ${leadId}`;
}

// ── a new lead ──
// `fields`: name, phone, email, city, zip, best, source ("questions",
// "planner", "shop" or "custom"), project ({ room, style, finish, when } or
// null), order (from the shop's bag: { lines: [{ item, slug, piece, size,
// dims, picks: [{ label, value }], query, qty, each, total }], total }; one
// piece before 12-23, read through lib/lead-fields orderLines), custom (a
// piece of their own: { piece, pieceName, wood, woodName, room, roomName,
// size: { W, D, H } or null, sentence }, lib/shop/custom), notes
export async function createLead(fields) {
  const kind = kindOrThrow();
  const id = crypto.randomBytes(9).toString("base64url");
  const now = new Date().toISOString();
  const lead = { id, createdAt: now, status: "new", history: [{ status: "new", at: now }], note: "", ...fields, designs: [], files: [] };
  if (kind === "file") await writeJson(lead);
  else {
    const sql = await sqlReady();
    await sql`insert into noaheye_leads (id, created_at, data) values (${id}, ${now}, ${sql.json(lead)})`;
  }
  return lead;
}

// A design from the planner, on its lead: `design` its summary and what
// came with it, `images` [{ name, mime, bytes }] (the plan, the walls, the
// 3D view), `data` its JSON (opens it again in the planner) or null.
export async function addDesign(leadId, design, images, data) {
  const pictures = [];
  for (const img of images) pictures.push({ file: await putBytes(leadId, img.bytes, img.mime), name: img.name, mime: img.mime });
  const dataFile = data ? await putBytes(leadId, Buffer.from(data), "application/json") : null;
  const entry = {
    at: new Date().toISOString(),
    ...design,
    images: pictures,
    data: dataFile,
    // the picture for the lists: the 3D view, else the first
    thumb: (pictures.find((p) => p.name === "3d") ?? pictures[0])?.file ?? null,
  };
  const saved = await mutate(leadId, (lead) => ({ ...lead, designs: [...(lead.designs ?? []), entry] }));
  if (!saved) throw new LeadGone();
  return entry;
}

// A file they attached: a photo (made again, without its location) or a
// PDF as it came → its entry on the lead
export async function addAttachment(leadId, { name, mime, bytes }) {
  const lead = await readLead(leadId);
  if (!lead) throw new LeadGone();
  if ((lead.files ?? []).length >= ATTACH.most) throw new TooManyFiles();

  let out = bytes;
  let kept = mime;
  let size = {};
  if (mime === "application/pdf") {
    if (bytes.subarray(0, 5).toString("latin1") !== "%PDF-") throw new NotAFile();
  } else {
    try {
      const { data, info } = await sharp(bytes, { limitInputPixels: 80e6, failOn: "error" })
        .rotate()
        .resize(ATTACH.photoSide, ATTACH.photoSide, { fit: "inside", withoutEnlargement: true })
        .toColorspace("srgb")
        .flatten({ background: "#ffffff" })
        .jpeg({ quality: 82, mozjpeg: true })
        .toBuffer({ resolveWithObject: true });
      out = data;
      kept = "image/jpeg";
      size = { w: info.width, h: info.height };
    } catch {
      throw new NotAFile();
    }
  }

  const fileId = await putBytes(leadId, out, kept);
  const base = String(name || "").replace(/[\u0000-\u001f\u007f/\\]/g, "").trim().slice(0, 100) || (kept === "application/pdf" ? "plan" : "photo");
  const entry = {
    id: fileId,
    name: kept === "image/jpeg" ? `${base.replace(/\.[a-z0-9]{2,5}$/i, "")}.jpg` : base.toLowerCase().endsWith(".pdf") ? base : `${base}.pdf`,
    mime: kept,
    bytes: out.length,
    ...size,
    at: new Date().toISOString(),
  };
  try {
    const saved = await mutate(leadId, (l) => {
      if ((l.files ?? []).length >= ATTACH.most) throw new TooManyFiles();
      return { ...l, files: [...(l.files ?? []), entry] };
    });
    if (!saved) throw new LeadGone();
  } catch (error) {
    await dropBytes(leadId, fileId, kept).catch((e) => console.error("[leads] couldn't drop a file's bytes", e));
    throw error;
  }
  return entry;
}

// ── reading ──
// what the list shows of each, newest first
export async function listLeads() {
  const kind = storeKind();
  if (kind === "none") return [];
  if (kind === "file") {
    let names = [];
    try {
      names = (await fs.readdir(DIR)).filter((n) => n.endsWith(".json"));
    } catch {
      return [];
    }
    const leads = (await Promise.all(names.map((n) => readJson(n.slice(0, -5))))).filter(Boolean);
    return leads.map((l) => rowOf(l, l.designs?.length ?? 0, l.designs?.at(-1))).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  const sql = await sqlReady();
  const rows = await sql`
    select id, created_at, data - 'designs' as data,
      jsonb_array_length(coalesce(data->'designs', '[]'::jsonb)) as designs,
      (data->'designs'->(-1)) - 'items' - 'walls' - 'openings' - 'overlaps' - 'images' as last
    from noaheye_leads order by created_at desc limit 2000`;
  return rows.map((r) => rowOf({ ...parsed(r.data), id: r.id }, Number(r.designs), parsed(r.last)));
}

function rowOf(l, designs, last) {
  return {
    id: l.id,
    createdAt: l.createdAt,
    status: l.status,
    name: l.name,
    phone: l.phone,
    city: l.city,
    source: l.source,
    project: l.project ?? null,
    order: l.order ?? null,
    custom: l.custom ?? null,
    designs,
    design: last ? { title: last.title, thumb: last.thumb ?? null, at: last.at } : null,
    files: l.files?.length ?? 0,
  };
}

// the whole lead, or null
export async function readLead(id) {
  if (!isLeadId(id)) return null;
  const kind = storeKind();
  if (kind === "none") return null;
  if (kind === "file") return readJson(id);
  const sql = await sqlReady();
  const [row] = await sql`select data from noaheye_leads where id = ${id}`;
  return row ? parsed(row.data) : null;
}

// a picture or file of a lead: { bytes, mime, name } or null
export async function readLeadFile(lead, fileId) {
  if (!lead || !isFileId(fileId)) return null;
  const meta = fileOf(lead, fileId);
  if (!meta) return null;
  if (storeKind() === "file") {
    try {
      return { ...meta, bytes: await fs.readFile(bytesPath(lead.id, fileId, meta.mime)) };
    } catch {
      return null;
    }
  }
  const sql = await sqlReady();
  const [row] = await sql`select bytes from noaheye_lead_files where id = ${fileId} and lead_id = ${lead.id}`;
  return row ? { ...meta, bytes: row.bytes } : null;
}

// what a file of the lead is: { name, mime }
function fileOf(lead, fileId) {
  const attached = (lead.files ?? []).find((f) => f.id === fileId);
  if (attached) return { name: attached.name, mime: attached.mime };
  for (const d of lead.designs ?? []) {
    const pic = (d.images ?? []).find((p) => p.file === fileId);
    if (pic) return { name: `${pic.name}.${EXT[pic.mime] ?? "jpg"}`, mime: pic.mime };
    if (d.data === fileId) return { name: "design.json", mime: "application/json" };
  }
  return null;
}

export async function countNew() {
  const kind = storeKind();
  if (kind === "none") return 0;
  if (kind === "file") return (await listLeads()).filter((l) => l.status === "new").length;
  const sql = await sqlReady();
  const [row] = await sql`select count(*)::int as n from noaheye_leads where data->>'status' = 'new'`;
  return row?.n ?? 0;
}

// ── his changes ──
// { status, note } → the lead, or null
export async function updateLead(id, { status, note }) {
  return mutate(id, (lead) => {
    const next = { ...lead };
    if (status && status !== lead.status && STATUSES.some((s) => s.id === status)) {
      next.status = status;
      next.history = [...(lead.history ?? []), { status, at: new Date().toISOString() }].slice(-HISTORY);
    }
    if (typeof note === "string") next.note = note.slice(0, NOTE_MAX);
    return next;
  });
}

// the lead and everything that came with it
export async function deleteLead(id) {
  if (!isLeadId(id)) return false;
  const kind = kindOrThrow();
  if (kind === "file") {
    return serial(id, async () => {
      const had = Boolean(await readJson(id));
      await fs.rm(jsonPath(id), { force: true });
      await fs.rm(path.join(DIR, id), { recursive: true, force: true });
      return had;
    });
  }
  const sql = await sqlReady();
  return sql.begin(async (tx) => {
    await tx`delete from noaheye_lead_files where lead_id = ${id}`;
    const gone = await tx`delete from noaheye_leads where id = ${id} returning id`;
    return gone.length > 0;
  });
}
