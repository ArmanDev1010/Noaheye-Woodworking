// node scripts/area-map.cjs <folder>: the homepage's areas map (Home/Areas): the
// land, the county lines and the ZIP codes, in miles from Granada Hills (x east,
// y south), written to src/data/areaMap.js and src/data/zipMiles.js. Run again
// if the middle moves (BASE here and SERVICE_BASE in data/areas.js together).
// <folder> holds the public sources, downloaded once:
//   land10.geojson     https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_land.geojson
//   coast10.geojson    https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_coastline.geojson
//   ca-counties.geojson https://raw.githubusercontent.com/codeforgermany/click_that_hood/main/public/data/california-counties.geojson
//   geonames/US.txt    https://download.geonames.org/export/zip/US.zip, unzipped (CC BY 4.0: credited under the map)
// (Census ZIP centroids were tried first: a coastal ZIP's centre can fall out at
// the islands, Ventura's 93001 read 74 miles; GeoNames puts each on its town.)
const fs = require("fs");
const path = require("path");
const repo = path.join(__dirname, "..");
const D = process.argv[2];
const BASE = [34.2647, -118.5232];
const KX = 69.172 * Math.cos((BASE[0] * Math.PI) / 180), KY = 69.0;
const P = ([lng, lat]) => [(lng - BASE[1]) * KX, (BASE[0] - lat) * KY];
const B = { x0: -150, x1: 150, y0: -100, y1: 100 };
const r1 = (n) => Math.round(n * 10) / 10;

// clip a closed ring to the box (Sutherland–Hodgman)
function clip(ring) {
  const edges = [
    [(p) => p[0] >= B.x0, (a, b) => { const t = (B.x0 - a[0]) / (b[0] - a[0]); return [B.x0, a[1] + t * (b[1] - a[1])]; }],
    [(p) => p[0] <= B.x1, (a, b) => { const t = (B.x1 - a[0]) / (b[0] - a[0]); return [B.x1, a[1] + t * (b[1] - a[1])]; }],
    [(p) => p[1] >= B.y0, (a, b) => { const t = (B.y0 - a[1]) / (b[1] - a[1]); return [a[0] + t * (b[0] - a[0]), B.y0]; }],
    [(p) => p[1] <= B.y1, (a, b) => { const t = (B.y1 - a[1]) / (b[1] - a[1]); return [a[0] + t * (b[0] - a[0]), B.y1]; }],
  ];
  let out = ring;
  for (const [inside, cut] of edges) {
    const inp = out; out = [];
    for (let i = 0; i < inp.length; i++) {
      const a = inp[(i + inp.length - 1) % inp.length], b = inp[i];
      if (inside(b)) { if (!inside(a)) out.push(cut(a, b)); out.push(b); }
      else if (inside(a)) out.push(cut(a, b));
    }
    if (!out.length) return [];
  }
  return out;
}
// Douglas–Peucker
function simplify(pts, tol) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const st = [[0, pts.length - 1]];
  while (st.length) {
    const [i, j] = st.pop(); let md = 0, mk = -1;
    const [ax, ay] = pts[i], [bx, by] = pts[j]; const dx = bx - ax, dy = by - ay; const L = Math.hypot(dx, dy) || 1e-9;
    for (let k = i + 1; k < j; k++) { const d = Math.abs((pts[k][0] - ax) * dy - (pts[k][1] - ay) * dx) / L; if (d > md) { md = d; mk = k; } }
    if (md > tol) { keep[mk] = 1; st.push([i, mk], [mk, j]); }
  }
  return pts.filter((_, k) => keep[k]);
}
const d = (pts, close) => "M" + pts.map((p) => `${r1(p[0])} ${r1(p[1])}`).join("L") + (close ? "Z" : "");

// land
const land = JSON.parse(fs.readFileSync(path.join(D, "land10.geojson"), "utf8"));
const rings = [];
for (const f of land.features) {
  const polys = f.geometry.type === "MultiPolygon" ? f.geometry.coordinates : [f.geometry.coordinates];
  for (const poly of polys) for (const ring of poly) {
    if (!ring.some(([lng, lat]) => lng > -121.5 && lng < -115.5 && lat > 32.6 && lat < 36)) continue;
    const open = ring.slice(0, -1);
    const c = clip(open.map(P));
    const area = Math.abs(c.reduce((t, p, i) => { const q = c[(i + 1) % c.length]; return t + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
    if (c.length > 2 && area > 0.5) rings.push(simplify(c, 0.12));
  }
}
const landD = rings.map((r) => d(r, true)).join("");

// coastline segments (for telling coast from county lines)
const coast = JSON.parse(fs.readFileSync(path.join(D, "coast10.geojson"), "utf8"));
const cpts = [];
for (const f of coast.features) {
  const lines = f.geometry.type === "MultiLineString" ? f.geometry.coordinates : [f.geometry.coordinates];
  for (const l of lines) for (const p of l) { const q = P(p); if (q[0] > B.x0 - 20 && q[0] < B.x1 + 20 && q[1] > B.y0 - 20 && q[1] < B.y1 + 20) cpts.push(q); }
}
const nearCoast = (p, r) => cpts.some((q) => Math.abs(q[0] - p[0]) < r && Math.abs(q[1] - p[1]) < r && Math.hypot(q[0] - p[0], q[1] - p[1]) < r);

// county lines: every county outline's segments, less those along the coast
const counties = JSON.parse(fs.readFileSync(path.join(D, "ca-counties.geojson"), "utf8"));
const NAMES = ["Los Angeles", "Ventura", "Orange", "Kern", "San Bernardino", "Riverside", "Santa Barbara", "San Diego"];
const segs = new Map();
const kept = [];
const segDist = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1]; const L2 = dx * dx + dy * dy || 1e-9; const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2)); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
const near = (m) => kept.some(([a, b]) => segDist(m, a, b) < 0.5);
for (const f of counties.features) {
  if (!NAMES.includes(f.properties.name)) continue;
  const polys = f.geometry.type === "MultiPolygon" ? f.geometry.coordinates : [f.geometry.coordinates];
  for (const poly of polys) {
    const ring = poly[0].map(P);
    for (let i = 1; i < ring.length; i++) {
      const a = ring[i - 1], b = ring[i];
      const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      if (nearCoast(mid, 1.6) && (nearCoast(a, 2.2) || nearCoast(b, 2.2))) continue;
      const out = (p) => p[0] < B.x0 - 5 || p[0] > B.x1 + 5 || p[1] < B.y0 - 5 || p[1] > B.y1 + 5;
      if (out(a) && out(b)) continue;
      const k = [a, b].map((p) => `${r1(p[0])},${r1(p[1])}`).sort().join("|");
      if (segs.has(k) || near(mid)) continue;
      segs.set(k, [a, b]);
      kept.push([a, b]);
    }
  }
}
// join segments into chains
const chains = [];
const left = new Map([...segs.values()].map((s, i) => [i, s]));
const key = (p) => `${r1(p[0])},${r1(p[1])}`;
while (left.size) {
  const [i, s] = left.entries().next().value; left.delete(i);
  const chain = [s[0], s[1]];
  let grew = true;
  while (grew) {
    grew = false;
    for (const [j, t] of left) {
      const e = key(chain[chain.length - 1]), h = key(chain[0]);
      if (key(t[0]) === e) { chain.push(t[1]); } else if (key(t[1]) === e) { chain.push(t[0]); }
      else if (key(t[1]) === h) { chain.unshift(t[0]); } else if (key(t[0]) === h) { chain.unshift(t[1]); }
      else continue;
      left.delete(j); grew = true;
    }
  }
  chains.push(simplify(chain, 0.15));
}
const bordersD = chains.map((c) => d(c, false)).join("");

// California ZIPs within 150 miles: where GeoNames puts each (its town),
// and the town's name
const zips = {};
const towns = [];
for (const line of fs.readFileSync(path.join(D, "geonames/US.txt"), "utf8").split(/\r?\n/)) {
  const c = line.split("\t");
  if (c[4] !== "CA") continue;
  const p = P([+c[10], +c[9]]);
  if (Math.hypot(...p) > 150) continue;
  let t = towns.indexOf(c[2]);
  if (t < 0) t = towns.push(c[2]) - 1;
  zips[c[1]] = [r1(p[0]), r1(p[1]), t];
}
const head = (what) => `// ${what},
// in miles from Granada Hills (x east, y south; data/areas.js toMiles).
// Written by scripts/area-map.cjs from public map data (Natural Earth's 10m
// land, click_that_hood's California counties, GeoNames' ZIP codes); not
// edited by hand.\n`;
fs.writeFileSync(path.join(repo, "src/data/areaMap.js"),
  head("The areas map's ground (Home/Areas)") +
  `export const MAP_BOX = ${JSON.stringify(B)};\n\nexport const LAND = ${JSON.stringify(landD)};\n\nexport const COUNTY_LINES = ${JSON.stringify(bordersD)};\n`);
fs.writeFileSync(path.join(repo, "src/data/zipMiles.js"),
  head("Where each California ZIP within 150 miles sits (its town, GeoNames, CC BY 4.0)") +
  `export const ZIP_TOWNS = ${JSON.stringify(towns)};\n\n// zip: [x, y, its town in ZIP_TOWNS]\nexport const ZIP_MILES = ${JSON.stringify(zips)};\n`);
console.log("land", rings.length, landD.length, "borders", chains.length, bordersD.length, "zips", Object.keys(zips).length);
