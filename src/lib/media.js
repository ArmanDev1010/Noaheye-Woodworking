import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { db, NoStore, storeKind } from "@/lib/store";

// The photos Tigran adds in the admin (projects first), kept where the
// settings are (lib/store): in the database, or in .data/media on this
// computer. Each is made again here as a JPEG, 2400px at most, in sRGB,
// and with nothing else in it: a phone's photo carries where it was taken
// (his clients' homes), and none of that is kept. Its name is its content's
// fingerprint, so it never changes and can be cached for good. Served by
// app/media/[file]. Server only.

const MOST = 2400;
const DIR = path.join(process.cwd(), ".data", "media");

let table = null;
async function media() {
  const sql = await db();
  table ??= sql`create table if not exists noaheye_media (id text primary key, bytes bytea not null, width int not null, height int not null, saved_at timestamptz not null default now())`.catch(
    (error) => {
      table = null;
      throw error;
    },
  );
  await table;
  return sql;
}

export class NotAPhoto extends Error {
  constructor() {
    super("This file isn't a photo we can read. Use a JPEG or PNG.");
  }
}

// a photo as it came → { src, w, h }
export async function savePhoto(input) {
  const kind = storeKind();
  if (kind === "none") throw new NoStore();
  let out;
  try {
    out = await sharp(input, { limitInputPixels: 80e6, failOn: "error" })
      .rotate() // upright by its own orientation, before that's dropped
      .resize(MOST, MOST, { fit: "inside", withoutEnlargement: true })
      .toColorspace("srgb")
      .flatten({ background: "#ffffff" })
      .jpeg({ quality: 82, mozjpeg: true })
      .toBuffer({ resolveWithObject: true });
  } catch {
    throw new NotAPhoto();
  }
  const { data, info } = out;
  const id = crypto.createHash("sha256").update(data).digest("hex").slice(0, 24);
  if (kind === "file") {
    await fs.mkdir(DIR, { recursive: true });
    await fs.writeFile(path.join(DIR, `${id}.jpg`), data);
  } else {
    const sql = await media();
    await sql`insert into noaheye_media (id, bytes, width, height) values (${id}, ${data}, ${info.width}, ${info.height}) on conflict (id) do nothing`;
  }
  return { src: `/media/${id}.jpg`, w: info.width, h: info.height };
}

// its bytes, or null
export async function readPhoto(id) {
  if (!/^[a-f0-9]{24}$/.test(id)) return null;
  const kind = storeKind();
  if (kind === "none") return null;
  if (kind === "file") {
    try {
      return await fs.readFile(path.join(DIR, `${id}.jpg`));
    } catch {
      return null;
    }
  }
  const sql = await media();
  const [row] = await sql`select bytes from noaheye_media where id = ${id}`;
  return row?.bytes ?? null;
}
