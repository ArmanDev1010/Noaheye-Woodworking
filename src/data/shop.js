// The shop (Tigran's email, point 6: "add a shop section with set-size
// items, like desks, vanities and nightstands"; 12-22). Pieces we build
// often, each in a few set sizes, in the finishes and door styles the
// questions offer, with the price shown and ordered from the page: nothing
// is charged online, we call to confirm. The words are ours, for Tigran to
// check; so are the starting prices (lib/shop/fields: he sets his own at
// /admin/shop). Safe in the browser.
//
// A piece: `slug` (its page, /shop/<slug>), `name`, `plural`, `noun` (in
// "Order this …"), `line` (the cards and Google), `about` (its page),
// `details` (what's in it), `sizes` [{ w, d, h }] in inches (their key is
// the width), `start` (the size its page opens on), `model` (its 3D, in
// Start/model/pieces), `shown` (what the 3D shows that isn't in the price),
// `built` (a photo of one he built, when there is one), `look` the finish and
// doors its card and its page open on, `look2` its card's other picture
// (pointed at).

export const SHOP_STYLES = [
  { slug: "slab", title: "Flat slab", short: "Slab" },
  { slug: "shaker", title: "Shaker", short: "Shaker" },
  { slug: "gola", title: "Handleless", short: "Handleless" },
];

export const SHOP_FINISHES = [
  { slug: "white", title: "Painted white" },
  { slug: "color", title: "Painted color", note: "Any color you like: we match it when we call." },
  { slug: "oak", title: "White oak" },
  { slug: "walnut", title: "Walnut" },
];

export const SHOP_PIECES = [
  {
    slug: "nightstand",
    name: "Nightstand",
    plural: "Nightstands",
    noun: "nightstand",
    line: "Two drawers on legs, for beside the bed.",
    about:
      "A small piece we make for nearly every bedroom we build. Two drawers that run on soft-close slides and open all the way, a top for the lamp and your book, and legs that keep it light. Order two and they match exactly.",
    details: ["Two drawers, soft-close, opening all the way", "Legs 6 in tall, in the same finish", "Plywood box, every edge banded", "Wire hole in the back, for a charger"],
    sizes: [
      { w: 18, d: 16, h: 24 },
      { w: 22, d: 17, h: 25 },
      { w: 26, d: 18, h: 26 },
    ],
    start: 22,
    look: { finish: "walnut", style: "slab" },
    look2: { finish: "white", style: "shaker" },
    model: "nightstand",
    shown: "Shown with a lamp and a book; they're not included.",
  },
  {
    slug: "dresser",
    name: "Dresser",
    plural: "Dressers",
    noun: "dresser",
    line: "Six or nine deep drawers, on legs to match the nightstand.",
    about:
      "A low dresser with deep drawers, the bottom ones the deepest, on the same legs as our nightstand so the two go together. The drawers are built like our kitchen drawers: plywood boxes on soft-close slides that open all the way.",
    details: ["Six drawers (48 in) or nine (60 and 72 in)", "Soft-close slides, opening all the way", "Legs 6 in tall, in the same finish", "Plywood box, every edge banded"],
    sizes: [
      { w: 48, d: 20, h: 32 },
      { w: 60, d: 20, h: 32 },
      { w: 72, d: 20, h: 32 },
    ],
    start: 60,
    look: { finish: "oak", style: "slab" },
    look2: { finish: "color", style: "shaker" },
    model: "dresser",
    shown: "Shown with a mirror and a vase; they're not included.",
  },
  {
    slug: "desk",
    name: "Desk",
    plural: "Desks",
    noun: "desk",
    line: "A writing desk with a three-drawer pedestal; two on the widest.",
    about:
      "A desk for a home office or a bedroom corner. A thick top on a pedestal of three drawers, the bottom one deep enough for files, and a side panel at the other end. At 72 in it stands on two pedestals.",
    details: ["Three drawers, the bottom one for files (six at 72 in)", "Soft-close slides, opening all the way", "Top 1¼ in thick", "Wire hole at the back of the top"],
    sizes: [
      { w: 48, d: 24, h: 30 },
      { w: 60, d: 24, h: 30 },
      { w: 72, d: 26, h: 30 },
    ],
    start: 60,
    look: { finish: "oak", style: "shaker" },
    look2: { finish: "walnut", style: "slab" },
    model: "desk",
    shown: "Shown with a chair, a lamp and a screen; they're not included.",
  },
  {
    slug: "vanity",
    name: "Floating vanity",
    plural: "Floating vanities",
    noun: "vanity",
    line: "Hung on the wall, with deep drawers and one sink or two.",
    about:
      "A bathroom vanity hung on the wall, so the floor runs under it. Deep drawers instead of doors, cut around the plumbing, and one sink or two at 60 in. We hang it and level it.",
    details: ["Two deep drawers to each sink, cut around the plumbing", "Hung on the wall and leveled by us", "Made for a moist room: sealed edges", "One sink up to 48 in, two at 60 in"],
    sizes: [
      { w: 30, d: 21, h: 20 },
      { w: 36, d: 21, h: 20 },
      { w: 48, d: 21, h: 20 },
      { w: 60, d: 21, h: 20 },
    ],
    start: 36,
    look: { finish: "white", style: "gola" },
    look2: { finish: "walnut", style: "gola" },
    model: "vanity",
    shown: "Shown with a quartz top, a sink and a mirror: the top, sink and faucet are priced with you when we call.",
    built: { project: "white-floating-vanity", src: "/images/projects/white-floating-vanity/1.jpg", w: 2000, h: 2667, alt: "A white floating double vanity with two vessel sinks, in a bathroom with large stone tiles" },
  },
  {
    slug: "media-console",
    name: "Media console",
    plural: "Media consoles",
    noun: "media console",
    line: "A long, low cabinet for under the TV, its doors in pairs.",
    about:
      "A long, low cabinet for under the TV, built like the ones we make for living rooms: doors in pairs, a shelf behind each, and a hole at the back for the wires. It stands on a plinth set back from the doors.",
    details: ["Doors in pairs, soft-close", "A shelf behind each pair", "Wire holes at the back", "On a plinth set back 3 in"],
    sizes: [
      { w: 60, d: 18, h: 24 },
      { w: 72, d: 18, h: 24 },
      { w: 84, d: 18, h: 24 },
      { w: 96, d: 18, h: 24 },
    ],
    start: 72,
    look: { finish: "walnut", style: "slab" },
    look2: { finish: "white", style: "shaker" },
    model: "console",
    shown: "Shown with a TV, a plant and a vase; they're not included.",
    built: { src: "/images/shop/credenza.jpg", w: 3200, h: 2400, alt: "A long low cabinet in black-stained wood, its eight doors in pairs set in a frame, along a white wall", where: "Reseda" },
  },
];

export const pieceOf = (slug) => SHOP_PIECES.find((p) => p.slug === slug) ?? null;
export const sizeOf = (piece, w) => piece.sizes.find((s) => s.w === Number(w)) ?? null;
export const styleTitle = (slug) => SHOP_STYLES.find((s) => s.slug === slug)?.title ?? null;
export const finishTitle = (slug) => SHOP_FINISHES.find((f) => f.slug === slug)?.title ?? null;

// "22 in" / "22 × 17 × 25 in"
export const inches = (n) => `${n}\u00a0in`;
export const dims = (s) => `${s.w} W × ${s.d} D × ${s.h} H\u00a0in`;

// The shop's hero: his long black cabinet in Reseda (IMG_9098; 3200px, no
// metadata), its doors and edges traced on a 2000px copy (`lines`, in that
// copy's pixels: scratchpad shop/prof.cjs, rough.cjs, snap, rect.cjs).
export const SHOP_HERO = {
  src: "/images/shop/credenza.jpg",
  w: 2000,
  h: 1500,
  // where its top is (the ledge, at the left), in those pixels: the words stay above it
  top: 757,
  alt: "A long low cabinet in black-stained wood, eight doors in pairs, under a bare white wall",
  lines: [
    [207, 757.1, 1752, 797.6],
    [207, 770.2, 1751.9, 820.6],
    [62.1, 787.7, 1765, 865.5],
    [62.1, 796.5, 1764.9, 883.4],
    [1757.5, 820.8, 1764.6, 865.5],
    [1764.5, 870, 1753.5, 1499],
    [108, 1174.6, 1430.2, 1498],
    [71.6, 828.1, 318.6, 845.4],
    [105.9, 1140, 350.8, 1192.9],
    [71.6, 828.1, 105.9, 1140],
    [318.6, 845.4, 350.8, 1192.9],
    [199.7, 837.1, 232.2, 1167.3],
    [348.6, 845.5, 645.3, 863.7],
    [381.4, 1198.1, 668.2, 1262.9],
    [348.6, 845.5, 381.4, 1198.1],
    [645.3, 863.7, 668.2, 1262.9],
    [488.6, 854.1, 517.7, 1228.9],
    [683.2, 867.2, 1073.8, 894.3],
    [705.5, 1272.3, 1091.1, 1360.1],
    [683.2, 867.2, 705.5, 1272.3],
    [1073.8, 894.3, 1091.1, 1360.1],
    [862.1, 879.6, 881.6, 1312.4],
    [1118.9, 895.3, 1692.7, 935.9],
    [1136.7, 1368.4, 1685.7, 1490.3],
    [1118.9, 895.3, 1136.7, 1368.4],
    [1692.7, 935.9, 1685.7, 1490.3],
    [1379.3, 913.7, 1387.5, 1424.1],
  ],
};

// "18, 22 or 26 in wide"
export const widths = (piece) => {
  const w = piece.sizes.map((s) => s.w);
  return `${w.slice(0, -1).join(", ")} or ${w.at(-1)}\u00a0in wide`;
};

// The shop's questions (its page and each piece's), in plain words, only
// what the shop does as written on these pages. How long a piece takes is
// told on the call (Tigran hasn't said yet). In an answer, {{words}} opens
// the Start dialog and {{words|/path}} is a link (Home/FAQ).
export function shopFaqs() {
  return [
    {
      q: "Is delivery included in the price?",
      a: "Yes. We bring it to your home anywhere in Los Angeles, Ventura and Orange counties and set it in place, and a floating vanity we hang on the wall and level. A vanity's top, sink and faucet aren't in its price: we price them with you when we call.",
    },
    {
      q: "How do I pay?",
      a: "Nothing is charged on the website. When you order, we call you to go over the piece, the finish and the day we bring it, and you pay only once we've talked it through.",
    },
    {
      q: "How long does it take?",
      a: "Every piece is built for your order in our shop. When we call, we tell you when yours will be ready and set the day we bring it.",
    },
    {
      q: "Can you make it in another size?",
      a: "Yes. These are the sizes we build most, but every piece is made to order, so it can be wider, narrower, deeper or taller. {{Tell us what you need}} and we'll price it, or call us.",
    },
    {
      q: "What are the pieces made of?",
      a: "Plywood boxes with every edge banded on our machine, drawers on soft-close slides that open all the way, and the finish you pick: white oak, walnut, or painted. Painted color can be any color you like: we match it when we call.",
    },
    {
      q: "Can I see the wood and the paint before you build it?",
      a: "Yes. Ask when we call and we'll show you samples of the finish before we start.",
    },
  ];
}
