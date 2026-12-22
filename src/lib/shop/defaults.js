// The shop's starting catalog (12-22): the five pieces we opened it with,
// until Tigran saves his own at /admin/shop. The words and prices are ours,
// for him to check. Its photos are drawn from the questions' 3D (the
// scratchpad's shop/render.cjs), one in its corner of a room and one close
// up, in each color and door style, so a pick shows itself; his own photos
// take their place when he adds them. The wood swatches are cut from his
// jobs' doors (white oak from the wardrobe wall, walnut from the reception
// desk). Server only (lib/shop, the admin): it isn't sent to the browser.

const COLORS = [
  { id: "white", name: "Painted white", hex: "#f4f1eb", src: null, note: "", extra: 0, unit: "pct" },
  { id: "color", name: "Painted color", hex: "#62796a", src: null, note: "Any color you like: we match it when we call.", extra: 5, unit: "pct" },
  { id: "oak", name: "White oak", hex: null, src: "/images/shop/materials/white-oak.jpg", note: "", extra: 12, unit: "pct" },
  { id: "walnut", name: "Walnut", hex: null, src: "/images/shop/materials/walnut.jpg", note: "", extra: 20, unit: "pct" },
];

const DOORS = {
  id: "doors",
  name: "Doors",
  choices: [
    { id: "slab", name: "Flat slab", extra: 0, unit: "pct" },
    { id: "shaker", name: "Shaker", extra: 8, unit: "pct" },
    { id: "gola", name: "Handleless", extra: 10, unit: "pct" },
  ],
  pick: "slab",
};

const COLOR_WORDS = { white: "white-painted", color: "sage green painted", oak: "white oak", walnut: "walnut" };
const DOOR_WORDS = { slab: "flat", shaker: "Shaker", gola: "handleless" };

// its photos: in each color and door style, in its corner of a room, then
// close up (public/images/shop/<slug>/<color>-<doors>[-close].jpg, 1500×1125)
function photos(slug, noun, fronts, around) {
  const out = [];
  for (const c of COLORS)
    for (const d of DOORS.choices) {
      const what = `A ${COLOR_WORDS[c.id]} ${noun} with ${DOOR_WORDS[d.id]} ${fronts}`;
      out.push({ src: `/images/shop/${slug}/${c.id}-${d.id}.jpg`, w: 1500, h: 1125, alt: `${what}, ${around}, drawn in 3D`, color: c.id, choices: { doors: d.id } });
      out.push({ src: `/images/shop/${slug}/${c.id}-${d.id}-close.jpg`, w: 1500, h: 1125, alt: `${what}, close up, drawn in 3D`, color: c.id, choices: { doors: d.id } });
    }
  return out;
}

const sizes = (list) => list.map(([w, d, h, price]) => ({ id: String(w), name: "", w, d, h, price }));

export const DEFAULT_SHOP = {
  categories: [
    { id: "bedroom", name: "Bedroom" },
    { id: "office", name: "Office" },
    { id: "bathroom", name: "Bathroom" },
    { id: "living", name: "Living room" },
  ],
  items: [
    {
      id: "nightstand",
      slug: "nightstand",
      name: "Nightstand",
      plural: "Nightstands",
      category: "bedroom",
      line: "Two drawers on legs, for beside the bed.",
      about:
        "A small piece we make for nearly every bedroom we build. Two drawers that run on soft-close slides and open all the way, a top for the lamp and your book, and legs that keep it light. Order two and they match exactly.",
      details: ["Two drawers, soft-close, opening all the way", "Legs 6 in tall, in the same finish", "Plywood box, every edge banded", "Wire hole in the back, for a charger"],
      note: "The lamp and books are there for scale; they're not included.",
      photos: photos("nightstand", "nightstand", "drawers", "beside a lamp and books"),
      sizes: sizes([
        [18, 16, 24, 750],
        [22, 17, 25, 850],
        [26, 18, 26, 950],
      ]),
      size: "22",
      colors: COLORS,
      color: "walnut",
      options: [DOORS],
      drawing: "nightstand",
      projects: ["oak-wardrobe-wall", "oak-walk-in", "lit-glass-closet"],
      shown: true,
    },
    {
      id: "dresser",
      slug: "dresser",
      name: "Dresser",
      plural: "Dressers",
      category: "bedroom",
      line: "Six or nine deep drawers, on legs to match the nightstand.",
      about:
        "A low dresser with deep drawers, the bottom ones the deepest, on the same legs as our nightstand so the two go together. The drawers are built like our kitchen drawers: plywood boxes on soft-close slides that open all the way.",
      details: ["Six drawers (48 in) or nine (60 and 72 in)", "Soft-close slides, opening all the way", "Legs 6 in tall, in the same finish", "Plywood box, every edge banded"],
      note: "The mirror and the vase are there for scale; they're not included.",
      photos: photos("dresser", "dresser", "drawers", "under a round mirror"),
      sizes: sizes([
        [48, 20, 32, 2400],
        [60, 20, 32, 2900],
        [72, 20, 32, 3300],
      ]),
      size: "60",
      colors: COLORS,
      color: "oak",
      options: [DOORS],
      drawing: "dresser",
      projects: ["oak-walk-in", "black-glass-wardrobe", "oak-wardrobe-wall"],
      shown: true,
    },
    {
      id: "desk",
      slug: "desk",
      name: "Desk",
      plural: "Desks",
      category: "office",
      line: "A writing desk with a three-drawer pedestal; two on the widest.",
      about:
        "A desk for a home office or a bedroom corner. A thick top on a pedestal of three drawers, the bottom one deep enough for files, and a side panel at the other end. At 72 in it stands on two pedestals.",
      details: ["Three drawers, the bottom one for files (six at 72 in)", "Soft-close slides, opening all the way", "Top 1\u00bc in thick", "Wire hole at the back of the top"],
      note: "The screen and the lamp are there for scale; they're not included.",
      photos: photos("desk", "desk", "drawers", "with a screen and a lamp on it"),
      sizes: sizes([
        [48, 24, 30, 1500],
        [60, 24, 30, 1800],
        [72, 26, 30, 2500],
      ]),
      size: "60",
      colors: COLORS,
      color: "oak",
      options: [{ ...DOORS, pick: "shaker" }],
      drawing: "desk",
      projects: ["walnut-reception-desk", "beauty-salon", "oak-bookcase"],
      shown: true,
    },
    {
      id: "vanity",
      slug: "vanity",
      name: "Floating vanity",
      plural: "Floating vanities",
      category: "bathroom",
      line: "Hung on the wall, with deep drawers and one sink or two.",
      about:
        "A bathroom vanity hung on the wall, so the floor runs under it. Deep drawers instead of doors, cut around the plumbing, and one sink or two at 60 in. We hang it and level it.",
      details: ["Two deep drawers to each sink, cut around the plumbing", "Hung on the wall and leveled by us", "Made for a moist room: sealed edges", "One sink up to 48 in, two at 60 in"],
      note: "The top, sink and faucet aren't in the price: we price them with you when we call.",
      photos: photos("vanity", "floating vanity", "drawers", "with a sink, under a mirror"),
      sizes: sizes([
        [30, 21, 20, 1400],
        [36, 21, 20, 1600],
        [48, 21, 20, 2100],
        [60, 21, 20, 2600],
      ]),
      size: "36",
      colors: COLORS,
      color: "white",
      options: [{ ...DOORS, pick: "gola" }],
      drawing: "vanity",
      projects: ["white-floating-vanity", "copper-gloss-vanity", "oak-vanity"],
      shown: true,
    },
    {
      id: "media-console",
      slug: "media-console",
      name: "Media console",
      plural: "Media consoles",
      category: "living",
      line: "A long, low cabinet for under the TV, its doors in pairs.",
      about:
        "A long, low cabinet for under the TV, built like the ones we make for living rooms: doors in pairs, a shelf behind each, and a hole at the back for the wires. It stands on a plinth set back from the doors.",
      details: ["Doors in pairs, soft-close", "A shelf behind each pair", "Wire holes at the back", "On a plinth set back 3 in"],
      note: "The TV, the plant and the vase are there for scale; they're not included.",
      photos: photos("media-console", "media console", "doors", "under a TV"),
      sizes: sizes([
        [60, 18, 24, 1900],
        [72, 18, 24, 2200],
        [84, 18, 24, 2500],
        [96, 18, 24, 2800],
      ]),
      size: "72",
      colors: COLORS,
      color: "walnut",
      options: [DOORS],
      drawing: "console",
      projects: ["walnut-bar-bookcase", "black-bar-wall", "oak-bookcase"],
      shown: true,
    },
  ],
};
