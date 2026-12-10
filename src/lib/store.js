import fs from "node:fs/promises";
import path from "node:path";

// Where the admin's settings are kept (the price list, the projects; leads
// later): each setting by name (its value as JSON), and every save
// kept as a version to go back to (the last 50 of each).
//
//   DATABASE_URL (or POSTGRES_URL)  a Postgres database: Neon from Vercel's
//                  Storage tab sets it, Supabase gives one to paste in.
//                  The tables are made on first use.
//   neither, on this computer       a file, .data/admin.json (gitignored)
//   neither, on Vercel              nothing can be saved (its disk is
//                  read-only): reads give nothing, saves say so
//
// Server only.

const URL_ = process.env.DATABASE_URL || process.env.POSTGRES_URL || "";
const KEEP = 50;

export const storeKind = () => (URL_ ? "database" : process.env.VERCEL ? "none" : "file");

export class NoStore extends Error {
  constructor() {
    super("No database is connected yet, so nothing can be saved. Connect one in the hosting dashboard and redeploy.");
  }
}

// ── Postgres ──
let ready = null;
// the connection, made once (lib/media keeps the photos in the same database)
export function db() {
  if (!ready) {
    ready = (async () => {
      const { default: postgres } = await import("postgres");
      // one connection per server instance; no prepared statements, so a
      // pooled connection (Neon's, Supabase's) works too
      const sql = postgres(URL_, { max: 1, prepare: false, idle_timeout: 20, connect_timeout: 10, onnotice: () => {} });
      await sql`create table if not exists noaheye_settings (key text primary key, value jsonb not null, saved_at timestamptz not null default now())`;
      await sql`create table if not exists noaheye_versions (id bigserial primary key, key text not null, value jsonb not null, saved_at timestamptz not null default now())`;
      await sql`create index if not exists noaheye_versions_key on noaheye_versions (key, id desc)`;
      return sql;
    })().catch((error) => {
      ready = null;
      throw error;
    });
  }
  return ready;
}

// a value read back (one saved as a string by mistake reads as what it says)
const parsed = (v) => {
  if (typeof v !== "string") return v;
  try {
    return JSON.parse(v);
  } catch {
    return null;
  }
};

// ── the file ──
const FILE = path.join(process.cwd(), ".data", "admin.json");
async function readFile() {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8"));
  } catch {
    return { settings: {}, versions: [], next: 1 };
  }
}
async function writeFile(data) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  const tmp = `${FILE}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data, null, 1));
  await fs.rename(tmp, FILE);
}

// { value, savedAt } or null
export async function readSetting(key) {
  const kind = storeKind();
  if (kind === "none") return null;
  if (kind === "file") {
    const s = (await readFile()).settings[key];
    return s ? { value: s.value, savedAt: s.savedAt } : null;
  }
  const sql = await db();
  const [row] = await sql`select value, saved_at from noaheye_settings where key = ${key}`;
  return row ? { value: parsed(row.value), savedAt: row.saved_at.toISOString() } : null;
}

// saves it and keeps it as a version; → { savedAt, id }
export async function writeSetting(key, value) {
  const kind = storeKind();
  if (kind === "none") throw new NoStore();
  if (kind === "file") {
    const data = await readFile();
    const savedAt = new Date().toISOString();
    const id = data.next++;
    data.settings[key] = { value, savedAt };
    data.versions.push({ id, key, value, savedAt });
    const mine = data.versions.filter((v) => v.key === key);
    const drop = new Set(mine.slice(0, Math.max(0, mine.length - KEEP)).map((v) => v.id));
    data.versions = data.versions.filter((v) => !drop.has(v.id));
    await writeFile(data);
    return { savedAt, id };
  }
  const sql = await db();
  // the value as an object (sql.json): as a JSON string it would be stored
  // as one string, quoted again
  const json = sql.json(value);
  return sql.begin(async (tx) => {
    const [row] = await tx`
      insert into noaheye_settings (key, value, saved_at) values (${key}, ${json}, now())
      on conflict (key) do update set value = excluded.value, saved_at = excluded.saved_at
      returning saved_at`;
    const [version] = await tx`insert into noaheye_versions (key, value, saved_at) values (${key}, ${json}, ${row.saved_at}) returning id`;
    await tx`
      delete from noaheye_versions where key = ${key} and id not in (
        select id from noaheye_versions where key = ${key} order by id desc limit ${KEEP})`;
    return { savedAt: row.saved_at.toISOString(), id: Number(version.id) };
  });
}

// the saves of a setting, newest first: [{ id, savedAt }]
export async function listVersions(key, limit = 12) {
  const kind = storeKind();
  if (kind === "none") return [];
  if (kind === "file") {
    return (await readFile()).versions
      .filter((v) => v.key === key)
      .sort((a, b) => b.id - a.id)
      .slice(0, limit)
      .map((v) => ({ id: v.id, savedAt: v.savedAt }));
  }
  const sql = await db();
  const rows = await sql`select id, saved_at from noaheye_versions where key = ${key} order by id desc limit ${limit}`;
  return rows.map((r) => ({ id: Number(r.id), savedAt: r.saved_at.toISOString() }));
}

// one saved version's value, or null
export async function readVersion(key, id) {
  const kind = storeKind();
  if (kind === "none" || !Number.isSafeInteger(id)) return null;
  if (kind === "file") return (await readFile()).versions.find((v) => v.key === key && v.id === id)?.value ?? null;
  const sql = await db();
  const [row] = await sql`select value from noaheye_versions where key = ${key} and id = ${id}`;
  return parsed(row?.value) ?? null;
}
