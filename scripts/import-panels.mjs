// Brings Tigran's panel colors into the site (12-25: the cabinet shop).
//
//   npm run import-panels [-- "<his folder>"]
//
// His folder holds "Noaheye Panel Colors.csv" (name, code, price per sheet,
// sheet size, collection, picture file) and two sets of pictures. For each
// row this makes, with no metadata at all:
//   public/images/panels/<id>.jpg      the texture the 3D cabinet wears (the
//                                      sheet's width across it, so one inch
//                                      of cabinet is one inch of sheet)
//   public/images/panels/s/<id>.jpg    a small square for the picker
// and writes src/data/panels.json: what the browser needs (no prices).
// The sheet prices are his cost: they go to src/lib/cabinets/panel-costs.json,
// read only on the server.

import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const FOLDER = process.argv[2] || "C:/Users/Admin/Downloads/Noaheye Panel Colors for Website";
const OUT = path.join(ROOT, "public/images/panels");
const TEX_W = 1280;
const SWATCH = 160;

const COLLECTIONS = {
  "Wood and Stone Looks": { id: "wood", name: "Wood & stone looks" },
  "Solid Colors": { id: "solid", name: "Solid colors" },
  "Italian Collection - SM Art": { id: "sm-art", name: "SM'Art, Italy" },
  "Italian Collection - Emporio Skin": { id: "emporio", name: "Emporio Skin, Italy" },
};

const csv = fs.readFileSync(path.join(FOLDER, "Noaheye Panel Colors.csv"), "utf8").replace(/^\uFEFF/, "");
const rows = csv
  .split(/\r?\n/)
  .filter(Boolean)
  .slice(1)
  .map((l) => {
    const [name, code, price, sheet, collection, file] = l.split(",").map((s) => s.trim());
    return { name, code, price: Number(price), sheet, collection, file };
  });

fs.mkdirSync(path.join(OUT, "s"), { recursive: true });

const hex = (r, g, b) => `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;

// which way the grain runs: vertical lines make big left-right changes
async function grainOf(file) {
  const { data, info } = await sharp(file).resize(256, null).greyscale().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  let dx = 0;
  let dy = 0;
  let mean = 0;
  for (let y = 1; y < h; y++)
    for (let x = 1; x < w; x++) {
      const v = data[y * w + x];
      dx += Math.abs(v - data[y * w + x - 1]);
      dy += Math.abs(v - data[(y - 1) * w + x]);
      mean += v;
    }
  const n = (w - 1) * (h - 1);
  const ratio = (dx + 0.01) / (dy + 0.01);
  const busy = (dx + dy) / n; // how much the surface changes at all
  if (busy < 1.2) return "none";
  if (ratio > 1.25) return "vertical";
  if (ratio < 0.8) return "horizontal";
  return "none";
}

// planks the picture can't tell the way of (the boards' edges look like a pattern both ways)
const GRAIN_FIX = { "k354-colonial-grange-oak": "vertical", "k355-platinum-grange-oak": "vertical" };

const panels = [];
const costs = {};
for (const r of rows) {
  const col = COLLECTIONS[r.collection];
  if (!col) throw new Error(`Unknown collection: ${r.collection}`);
  const full = path.join(FOLDER, "Pictures full size", r.file);
  const small = path.join(FOLDER, "Pictures for website", r.file);
  for (const f of [full, small]) if (!fs.existsSync(f)) throw new Error(`Missing picture: ${f}`);
  const id = r.file.replace(/\.jpg$/i, "");

  const tex = await sharp(full).resize({ width: TEX_W, withoutEnlargement: true }).jpeg({ quality: 76, mozjpeg: true }).toFile(path.join(OUT, `${id}.jpg`));
  await sharp(small).resize(SWATCH, SWATCH, { fit: "cover" }).jpeg({ quality: 74, mozjpeg: true }).toFile(path.join(OUT, "s", `${id}.jpg`));
  const st = await sharp(small).resize(64, 64).stats();
  const [R, G, B] = st.channels.map((c) => c.mean);
  const [sheetW] = r.sheet.match(/\d+/g).map(Number);

  panels.push({
    id,
    name: r.name,
    code: r.code || null,
    collection: col.id,
    // Panellis' price lists know two kinds of surface: textured (Kronospan,
    // SM'Art, Emporio Skin) and super matt. Maxximatt is the matt one.
    facing: /maxximatt/i.test(r.name) ? "SM" : "TEXTURE",
    grain: GRAIN_FIX[id] ?? (await grainOf(full)),
    tone: hex(R, G, B),
    sheetW,
    w: tex.width,
    h: tex.height,
  });
  costs[id] = { sheet: r.sheet, price: r.price };
}

const order = Object.values(COLLECTIONS).map((c) => c.id);
panels.sort((a, b) => order.indexOf(a.collection) - order.indexOf(b.collection) || a.name.localeCompare(b.name));
fs.writeFileSync(path.join(ROOT, "src/data/panels.json"), JSON.stringify({ collections: Object.values(COLLECTIONS), panels }, null, 1) + "\n");
fs.mkdirSync(path.join(ROOT, "src/lib/cabinets"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "src/lib/cabinets/panel-costs.json"), JSON.stringify(costs, null, 1) + "\n");

// the pictures carry nothing of the camera or the maker
const check = await sharp(path.join(OUT, `${panels[0].id}.jpg`)).metadata();
if (check.exif || check.icc || check.xmp) throw new Error("A panel picture kept metadata");

const by = {};
for (const p of panels) by[p.grain] = (by[p.grain] || 0) + 1;
const size = fs.readdirSync(OUT).filter((f) => f.endsWith(".jpg")).reduce((n, f) => n + fs.statSync(path.join(OUT, f)).size, 0);
console.log(`${panels.length} panels; grain`, by, `; textures ${(size / 1e6).toFixed(1)} MB`);
