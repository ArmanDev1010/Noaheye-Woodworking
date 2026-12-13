// node scripts/area-map.cjs <folder>: the homepage's areas map (Home/Areas): the
// land, the county lines, the three counties we work in and the ZIP codes, in
// miles from the middle of the three counties (x east, y south), written to
// src/data/areaMap.js and src/data/zips.js. ORIGIN here and in data/areas.js
// go together.
// <folder> holds the public sources, downloaded once:
//   land10.geojson     https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_land.geojson
//   coast10.geojson    https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_coastline.geojson
//   ca-counties.geojson https://raw.githubusercontent.com/codeforgermany/click_that_hood/main/public/data/california-counties.geojson
//   geonames/US.txt    https://download.geonames.org/export/zip/US.zip, unzipped (CC BY 4.0: credited under the map)
// (Census ZIP centroids were tried first: a coastal ZIP's centre can fall out at
// the islands; GeoNames puts each on its town and names its county.)
const fs = require("fs");
const path = require("path");
const repo = path.join(__dirname, "..");
const D = process.argv[2];
const ORIGIN = [34.1, -118.445];
const OURS = ["Los Angeles", "Ventura", "Orange"];
const NEAR = 15; // miles past the three counties' edge that still get "call us"
const KX = 69.172 * Math.cos((ORIGIN[0] * Math.PI) / 180), KY = 69.0;
const P = ([lng, lat]) => [(lng - ORIGIN[1]) * KX, (ORIGIN[0] - lat) * KY];
const B = { x0: -150, x1: 150, y0: -110, y1: 110 };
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
const area = (c) => Math.abs(c.reduce((t, p, i) => { const q = c[(i + 1) % c.length]; return t + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
const d = (pts, close) => "M" + pts.map((p) => `${r1(p[0])} ${r1(p[1])}`).join("L") + (close ? "Z" : "");

// land
const land = JSON.parse(fs.readFileSync(path.join(D, "land10.geojson"), "utf8"));
const rings = [];
for (const f of land.features) {
  const polys = f.geometry.type === "MultiPolygon" ? f.geometry.coordinates : [f.geometry.coordinates];
  for (const poly of polys) for (const ring of poly) {
    if (!ring.some(([lng, lat]) => lng > -121.5 && lng < -115.5 && lat > 32.4 && lat < 36)) continue;
    const c = clip(ring.slice(0, -1).map(P));
    if (c.length > 2 && area(c) > 0.5) rings.push(simplify(c, 0.12));
  }
}
const landD = rings.map((r) => d(r, true)).join("");

// coastline points (for telling coast from county lines)
const coast = JSON.parse(fs.readFileSync(path.join(D, "coast10.geojson"), "utf8"));
const cpts = [];
for (const f of coast.features) {
  const lines = f.geometry.type === "MultiLineString" ? f.geometry.coordinates : [f.geometry.coordinates];
  for (const l of lines) for (const p of l) { const q = P(p); if (q[0] > B.x0 - 20 && q[0] < B.x1 + 20 && q[1] > B.y0 - 20 && q[1] < B.y1 + 20) cpts.push(q); }
}
const nearCoast = (p, r) => cpts.some((q) => Math.abs(q[0] - p[0]) < r && Math.abs(q[1] - p[1]) < r && Math.hypot(q[0] - p[0], q[1] - p[1]) < r);

// county lines: every county outline's segments, less those along the coast
const counties = JSON.parse(fs.readFileSync(path.join(D, "ca-counties.geojson"), "utf8"));
const NAMES = [...OURS, "Kern", "San Bernardino", "Riverside", "Santa Barbara", "San Diego"];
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
const key = (p) => `${r1(p[0])},${r1(p[1])}`;
function chainUp(list) {
  const chains = [];
  const left = new Map(list.map((s, i) => [i, s]));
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
  return chains;
}
const chains = chainUp([...segs.values()]);
const bordersD = chains.map((c) => d(c, false)).join("");

// the three counties: each outline whole (its islands too, not the harbor
// slivers), and their extent without the far islands (San Clemente, San
// Nicolas), which the map leaves out
const ours = [];
const edge = []; // the three counties' outline segments, for "how far past"
const taken = new Set();
const ext = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
for (const name of OURS) {
  const f = counties.features.find((c) => c.properties.name === name);
  const polys = f.geometry.type === "MultiPolygon" ? f.geometry.coordinates : [f.geometry.coordinates];
  const parts = [];
  for (const poly of polys) {
    const ring = poly[0].slice(0, -1).map(P);
    if (area(ring) < 4) continue;
    for (let i = 0; i < ring.length; i++) edge.push([ring[i], ring[(i + 1) % ring.length]]);
    // the far islands (San Clemente, San Nicolas) are drawn, not framed
    if (!ring.some((p) => p[1] > 70 || p[0] < -61))
      for (const [x, y] of ring) { ext.x0 = Math.min(ext.x0, x); ext.x1 = Math.max(ext.x1, x); ext.y0 = Math.min(ext.y0, y); ext.y1 = Math.max(ext.y1, y); }
    parts.push(d(ring, true)); // coarse already: kept whole
  }
  // its land borders (not the coast), each once: a border two of ours
  // share goes with the first named
  const mine = [];
  for (const poly of polys) {
    const ring = poly[0].map(P);
    if (area(ring) < 4) continue;
    for (let i = 1; i < ring.length; i++) {
      const a = ring[i - 1], b = ring[i];
      const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      if (nearCoast(mid, 1.6) && (nearCoast(a, 2.2) || nearCoast(b, 2.2))) continue;
      const k = [a, b].map(key).sort().join("|");
      if (taken.has(k)) continue;
      taken.add(k);
      mine.push([a, b]);
    }
  }
  ours.push({ name, d: parts.join(""), borders: chainUp(mine).filter((c) => c.reduce((t, q, i) => t + (i ? Math.hypot(q[0] - c[i - 1][0], q[1] - c[i - 1][1]) : 0), 0) > 8).map((c) => d(c, false)) });
}
for (const k of Object.keys(ext)) ext[k] = r1(ext[k]);

// point in the three counties' polygons (for the ZIPs GeoNames leaves without a county)
const polysOf = (name) => {
  const f = counties.features.find((c) => c.properties.name === name);
  return (f.geometry.type === "MultiPolygon" ? f.geometry.coordinates : [f.geometry.coordinates]).map((p) => p[0].map(P));
};
const inside = (p, ring) => {
  let ins = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) ins = !ins;
  }
  return ins;
};
const OUR_POLYS = OURS.map(polysOf);

// California ZIPs within 150 miles: where GeoNames puts each (its town), the
// town, its county, and for one outside the three whether it's within NEAR
// miles of them
const zips = {};
const towns = [];
const zcounties = [...OURS];
const tally = { in: 0, near: 0, out: 0 };
for (const line of fs.readFileSync(path.join(D, "geonames/US.txt"), "utf8").split(/\r?\n/)) {
  const c = line.split("\t");
  if (c[4] !== "CA") continue;
  const p = P([+c[10], +c[9]]);
  if (Math.hypot(...p) > 150) continue;
  let t = towns.indexOf(c[2]);
  if (t < 0) t = towns.push(c[2]) - 1;
  let county = c[5].replace(/ County$/, "").trim();
  if (!county) county = OURS[OUR_POLYS.findIndex((ps) => ps.some((r) => inside(p, r)))] ?? "";
  let k = zcounties.indexOf(county);
  if (k < 0) k = zcounties.push(county) - 1;
  const row = [r1(p[0]), r1(p[1]), t, k];
  if (k >= OURS.length) {
    const far = Math.min(...edge.map(([a, b]) => segDist(p, a, b)));
    if (far <= NEAR) row.push(1);
    tally[far <= NEAR ? "near" : "out"]++;
  } else tally.in++;
  zips[c[1]] = row;
}
const head = (what) => `// ${what},
// in miles from the middle of the three counties (x east, y south;
// data/areas.js toMiles). Written by scripts/area-map.cjs from public map data
// (Natural Earth's 10m land, click_that_hood's California counties, GeoNames'
// ZIP codes); not edited by hand.\n`;
fs.writeFileSync(path.join(repo, "src/data/areaMap.js"),
  head("The areas map's ground (Home/Areas)") +
  `export const MAP_BOX = ${JSON.stringify(B)};\n\n// the three counties without the far islands\nexport const COUNTIES_BOX = ${JSON.stringify(ext)};\n\nexport const LAND = ${JSON.stringify(landD)};\n\nexport const COUNTY_LINES = ${JSON.stringify(bordersD)};\n\n// the counties we work in, their outlines\nexport const OUR_COUNTIES = ${JSON.stringify(ours, null, 1)};\n`);
fs.writeFileSync(path.join(repo, "src/data/zips.js"),
  head("Where each California ZIP within 150 miles sits (its town and county, GeoNames, CC BY 4.0)") +
  `export const ZIP_TOWNS = ${JSON.stringify(towns)};\n\n// the first three are the counties we work in\nexport const ZIP_COUNTIES = ${JSON.stringify(zcounties)};\n\n// zip: [x, y, its town in ZIP_TOWNS, its county in ZIP_COUNTIES, 1 when outside\n// the three but within ${NEAR} miles of them]\nexport const ZIPS = ${JSON.stringify(zips)};\n`);
console.log("land", rings.length, landD.length, "borders", chains.length, bordersD.length, "ours", ours.map((o) => o.d.length), "ext", ext, "zips", Object.keys(zips).length, tally, "counties", zcounties.length);
