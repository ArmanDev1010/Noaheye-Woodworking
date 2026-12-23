// Brings the shop's studio photos in (12-23): the pictures made in Gemini
// from the prompts page (Downloads\noaheye-shop-photos\prompts.html), saved
// as <piece>-<finish>-<shot>.png|jpg|webp:
//
//   npm run import-shop-photos                    (from ../noaheye-shop-photos/photos)
//   npm run import-shop-photos -- <folder>
//   npm run import-shop-photos -- --remove nightstand-oak-open
//
// and the shop hero's two pictures (Shop/ShopHero), saved as hero-1 and
// hero-2: public/images/shop/hero/1.jpg and 2.jpg, under "hero" in the list.
//
// Each becomes public/images/shop/<piece>/<finish>-<shot>.jpg: upright, sRGB,
// at most 2048 px, and no metadata at all. Each is listed in
// src/lib/shop/photos.json, marked `sample`: they're made with an image
// model, so the site tags them "Sample image" and drops them at launch
// (lib/shop/defaults, lib/shop). A picture already brought in is made again
// from its file each time; one no longer in the folder stays until removed.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const LIST = join(root, "src", "lib", "shop", "photos.json");
const PUBLIC = join(root, "public", "images", "shop");
const FINISHES = ["oak", "walnut", "black", "white"];
const SHOTS = ["angle", "front", "open", "room"];
const MAX = 2048;

// the pieces of the starting catalog, read from its file
const SLUGS = [...readFileSync(join(root, "src", "lib", "shop", "defaults.js"), "utf8").matchAll(/^\s*slug: "([a-z0-9-]+)",/gm)].map((m) => m[1]);
// a name: the piece, its finish, the shot; a "(1)" a browser adds is let be
const NAME = new RegExp(`^(${SLUGS.join("|")})-(${FINISHES.join("|")})-(${SHOTS.join("|")})(?:\\s*\\(\\d+\\))?$`, "i");
const HERO = /^hero-([12])(?:\s*\(\d+\))?$/i;
// where a name goes: { slug, file, entry } (the hero's under "hero"), or null
function placeOf(name) {
  const h = HERO.exec(name);
  if (h) return { slug: "hero", file: `${h[1]}.jpg`, key: `hero/${h[1]}`, entry: { n: Number(h[1]) } };
  const m = NAME.exec(name);
  if (!m) return null;
  const [, slug, color, shot] = m.map((s) => s.toLowerCase());
  return { slug, file: `${color}-${shot}.jpg`, key: `${slug}/${color}-${shot}`, entry: { color, shot } };
}

const list = existsSync(LIST) ? JSON.parse(readFileSync(LIST, "utf8")) : {};
const order = (a, b) => FINISHES.indexOf(a.color) - FINISHES.indexOf(b.color) || SHOTS.indexOf(a.shot) - SHOTS.indexOf(b.shot);
function write() {
  const out = {};
  for (const slug of SLUGS) if (list[slug]?.length) out[slug] = [...list[slug]].sort(order);
  if (list.hero?.length) out.hero = [...list.hero].sort((a, b) => a.n - b.n);
  writeFileSync(LIST, `${JSON.stringify(out, null, 2)}\n`);
}

const args = process.argv.slice(2);
if (args[0] === "--remove") {
  const names = args.slice(1);
  if (!names.length) {
    console.error("Name the pictures to take out, as nightstand-oak-open.");
    process.exit(1);
  }
  for (const name of names) {
    const at = placeOf(name.replace(/\.(png|jpe?g|webp)$/i, ""));
    if (!at) {
      console.error(`Not a picture's name: ${name}`);
      continue;
    }
    const { slug, file } = at;
    const had = (list[slug] ?? []).some((p) => p.file === file);
    list[slug] = (list[slug] ?? []).filter((p) => p.file !== file);
    rmSync(join(PUBLIC, slug, file), { force: true });
    if (existsSync(join(PUBLIC, slug)) && !readdirSync(join(PUBLIC, slug)).length) rmSync(join(PUBLIC, slug), { recursive: true });
    console.log(had ? `Took out ${slug}/${file}` : `${slug}/${file} wasn't in the shop`);
  }
  write();
  process.exit(0);
}

const folder = resolve(args[0] ?? join(root, "..", "noaheye-shop-photos", "photos"));
if (!existsSync(folder)) {
  console.error(`No folder at ${folder}`);
  process.exit(1);
}

// the pictures by where they go; of two for one place, the newest
const found = new Map();
const skipped = [];
for (const name of readdirSync(folder)) {
  const ext = extname(name).toLowerCase();
  if (![".png", ".jpg", ".jpeg", ".webp"].includes(ext)) continue;
  const place = placeOf(name.slice(0, -ext.length).trim());
  if (!place) {
    skipped.push(name);
    continue;
  }
  const at = statSync(join(folder, name)).mtimeMs;
  const had = found.get(place.key);
  if (had) console.warn(`Two pictures for ${place.key}: ${had.name} and ${name}. The newer one is used.`);
  if (!had || at > had.at) found.set(place.key, { name, ...place, at });
}

let made = 0;
for (const { name, slug, file, entry } of found.values()) {
  const dir = join(PUBLIC, slug);
  mkdirSync(dir, { recursive: true });
  // upright, sRGB, no metadata (sharp writes none unless asked), at most MAX
  const { data, info } = await sharp(join(folder, name))
    .rotate()
    .resize({ width: MAX, height: MAX, fit: "inside", withoutEnlargement: true })
    .toColorspace("srgb")
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer({ resolveWithObject: true });
  const meta = await sharp(data).metadata();
  if (meta.exif || meta.xmp || meta.iptc || meta.icc) {
    console.error(`${name} still carries metadata after making it again: not brought in.`);
    continue;
  }
  writeFileSync(join(dir, file), data);
  const square = Math.abs(info.width / info.height - 1) <= 0.02;
  list[slug] = [...(list[slug] ?? []).filter((p) => p.file !== file), { file, w: info.width, h: info.height, ...entry, sample: true }];
  made += 1;
  console.log(`${name} → ${slug}/${file} (${info.width}×${info.height}, ${Math.round(data.length / 1024)} KB)${square || slug === "hero" ? "" : ". Not square: the shop shows it cut to a square"}`);
}
write();

if (skipped.length) console.warn(`\nNot brought in (the name isn't <piece>-<finish>-<shot> or hero-1, hero-2): ${skipped.join(", ")}`);
console.log(`\n${made} brought in. What each piece has now:`);
for (const slug of SLUGS) {
  const have = list[slug] ?? [];
  const angles = FINISHES.filter((c) => have.some((p) => p.color === c && p.shot === "angle"));
  const views = SHOTS.slice(1).filter((s) => have.some((p) => p.shot === s));
  console.log(`  ${slug.padEnd(14)} ${have.length ? `finishes ${angles.join(", ") || "none"}${views.length ? `; ${views.join(", ")}` : ""}` : "none yet (its drawing shows)"}`);
}
const heroes = (list.hero ?? []).map((p) => `hero-${p.n}`);
console.log(`  ${"the hero".padEnd(14)} ${heroes.length ? heroes.join(", ") : "none yet (the pieces' drawings show)"}`);
