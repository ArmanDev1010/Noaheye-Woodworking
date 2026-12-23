// The shop's starting catalog (12-22; redone 12-23 as a store, the user:
// "feel like a e-commerce store… the items that we will show I dont want
// even the demo to be the 3d ones"): eight pieces, each drawn after one of
// his jobs (the knobs of his oak desk in Burbank, the black channels of the
// white floating vanity, the walnut bar wall, the lit glass bar cabinet, the
// black oak cabinet in Reseda), in the four finishes he builds in most. Until
// Tigran saves his own at /admin/shop. The words and prices are ours, for
// him to check. Server only (lib/shop, the admin): it isn't sent to the
// browser.
//
// The photos: studio shots the user makes in Gemini from our prompts
// (Downloads\noaheye-shop-photos\prompts.html, saved as
// <piece>-<finish>-<shot>), brought in by `npm run import-shop-photos`
// (scripts/import-shop-photos.mjs) into
// public/images/shop/<piece>/<finish>-<shot>.jpg and listed in
// ./photos.json. They're made with an image model, so they're marked
// `sample` and leave the shop at launch (LAUNCHED), as the sample reviews do:
// a piece with none shows its drawing (Shop/PieceSketch).

import { LAUNCHED } from "@/lib/seo";
import PHOTOS from "./photos.json";

const COLORS = [
  { id: "oak", name: "White oak", hex: null, src: "/images/shop/materials/white-oak.jpg", note: "", extra: 12, unit: "pct" },
  { id: "walnut", name: "Walnut", hex: null, src: "/images/shop/materials/walnut.jpg", note: "", extra: 20, unit: "pct" },
  { id: "black", name: "Black oak", hex: null, src: "/images/shop/materials/black-oak.jpg", note: "Oak stained black, its grain still there to see and feel.", extra: 15, unit: "pct" },
  { id: "white", name: "Painted white", hex: "#f4f1eb", src: null, note: "Another color? Any paint color is the same price: we match it when we call.", extra: 0, unit: "pct" },
];

const FINISH_WORDS = { oak: "white oak", walnut: "walnut", black: "black oak", white: "white painted" };

// the photos a piece has (./photos.json), in its own color first: each view
// of it, then the one view in every other color
function photos(slug, own, noun, views) {
  const list = (PHOTOS[slug] ?? []).filter((p) => !(p.sample && LAUNCHED));
  const rank = (p) => (p.color === own ? 0 : 1) * 10 + (["angle", "front", "open", "room"].indexOf(p.shot) + 1 || 9);
  return [...list]
    .sort((a, b) => rank(a) - rank(b))
    .map((p) => ({
      src: `/images/shop/${slug}/${p.file}`,
      w: p.w,
      h: p.h,
      alt: `A ${FINISH_WORDS[p.color] ?? ""} ${noun}${views[p.shot] ? `, ${views[p.shot]}` : ""}`.replace(/\s+/g, " "),
      color: p.color,
      choices: {},
      ...(p.sample ? { sample: true } : {}),
      // made on the studio's gray (all but the one in a room)
      ...(p.shot !== "room" ? { studio: true } : {}),
    }));
}

const sizes = (list) => list.map(([w, d, h, price]) => ({ id: String(w), name: "", w, d, h, price }));
const VIEWS = { angle: "seen from the front left", front: "from the front" };

export const DEFAULT_SHOP = {
  categories: [
    { id: "bedroom", name: "Bedroom" },
    { id: "office", name: "Office" },
    { id: "bathroom", name: "Bathroom" },
    { id: "living", name: "Living & dining" },
  ],
  items: [
    {
      id: "nightstand",
      slug: "nightstand",
      name: "Nightstand",
      plural: "Nightstands",
      category: "bedroom",
      line: "Two drawers with round wood knobs, on short legs.",
      about:
        "A small piece we make for nearly every bedroom we build. Two drawers on soft-close slides that open all the way, knobs turned from the same wood, and short square legs that keep it light. Order two and they match exactly, grain and all.",
      details: ["Two drawers, soft-close, opening all the way", "Knobs turned from the same wood", "Square legs, 6 in tall", "Plywood box, every edge banded", "A hole at the back for a charger"],
      note: "",
      photos: photos("nightstand", "walnut", "nightstand with two drawers and round wood knobs", { ...VIEWS, open: "its top drawer open", room: "beside a bed" }),
      sizes: sizes([
        [18, 16, 24, 750],
        [22, 17, 25, 850],
        [26, 18, 26, 950],
      ]),
      size: "22",
      colors: COLORS,
      color: "walnut",
      options: [],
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
      line: "Six or nine deep drawers, with the nightstand's knobs and legs.",
      about:
        "A low dresser with deep drawers, the bottom ones the deepest, on the same legs and with the same knobs as our nightstand, so the two go together. The drawers are built like our kitchen drawers: plywood boxes on soft-close slides that open all the way.",
      details: ["Six drawers at 48 in, nine at 60 and 72 in", "Soft-close slides, opening all the way", "Knobs turned from the same wood", "Square legs, 6 in tall", "Plywood box, every edge banded"],
      note: "",
      photos: photos("dresser", "oak", "dresser with three rows of drawers and round wood knobs", { ...VIEWS, open: "a drawer open", room: "under a round mirror" }),
      sizes: sizes([
        [48, 20, 32, 2400],
        [60, 20, 32, 2900],
        [72, 20, 32, 3300],
      ]),
      size: "60",
      colors: COLORS,
      color: "oak",
      options: [],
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
      line: "A wide middle drawer between two pedestals of drawers.",
      about:
        "Drawn after a desk we built for a home office in Burbank. A wide, shallow drawer in the middle for pens and papers, a pedestal of three drawers at each end, the bottom ones deep enough for files, and round knobs turned from the same wood. At 48 in it has one pedestal.",
      details: ["Seven drawers (four at 48 in)", "The bottom drawers take hanging files", "Soft-close slides, opening all the way", "Knobs turned from the same wood", "A hole in the top at the back for the wires"],
      note: "",
      photos: photos("desk", "oak", "desk with a middle drawer between two pedestals of drawers", { ...VIEWS, open: "its middle drawer open", room: "in a home office" }),
      sizes: sizes([
        [48, 24, 30, 1500],
        [60, 24, 30, 1900],
        [72, 26, 30, 2300],
      ]),
      size: "60",
      colors: COLORS,
      color: "oak",
      options: [],
      drawing: "desk",
      projects: ["walnut-reception-desk", "oak-bookcase", "beauty-salon"],
      shown: true,
    },
    {
      id: "bookcase",
      slug: "bookcase",
      name: "Bookcase",
      plural: "Bookcases",
      category: "office",
      line: "Open shelves over a cabinet with two doors.",
      about:
        "A tall bookcase as we build them into living rooms and offices: four thick shelves you can move, over a cabinet with two doors for what you'd rather not show. The doors open with a push, so nothing sticks out. We fix it to the wall when we set it in place.",
      details: ["Four shelves, 1 in thick, moved on pins", "Two doors below, push to open", "On a plinth set back from the front", "Fixed to the wall by us", "Plywood box, every edge banded"],
      note: "",
      photos: photos("bookcase", "oak", "bookcase with open shelves over two doors", { ...VIEWS, open: "a shelf close up", room: "in a living room" }),
      sizes: sizes([
        [30, 14, 84, 1700],
        [36, 14, 84, 1900],
        [48, 14, 84, 2500],
      ]),
      size: "36",
      colors: COLORS,
      color: "oak",
      options: [],
      drawing: "bookcase",
      projects: ["oak-bookcase", "walnut-bar-bookcase", "black-bar-wall"],
      shown: true,
    },
    {
      id: "vanity",
      slug: "vanity",
      name: "Floating vanity",
      plural: "Floating vanities",
      category: "bathroom",
      line: "Hung on the wall, two deep drawers with black finger channels.",
      about:
        "A bathroom vanity hung on the wall, so the floor runs under it, drawn after the white double vanity we built in Northridge. Deep drawers instead of doors, cut around the plumbing, and a black channel above each to open it by, so there are no handles. One sink, or two at 60 in. We hang it and level it.",
      details: ["Two deep drawers to each sink, cut around the plumbing", "Black finger channels instead of handles", "Hung on the wall and leveled by us", "Made for a moist room: sealed edges", "One sink up to 48 in, two at 60 in"],
      note: "The top, sink and faucet aren't in the price: we price them with you when we call.",
      photos: photos("vanity", "white", "floating vanity with two drawers and black finger channels", { ...VIEWS, open: "its top drawer open", room: "in a bathroom" }),
      sizes: sizes([
        [30, 21, 20, 1400],
        [36, 21, 20, 1600],
        [48, 21, 20, 2100],
        [60, 21, 20, 2600],
      ]),
      size: "36",
      colors: COLORS,
      color: "white",
      options: [],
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
      line: "Long and low, its doors in pairs, on a plinth set back.",
      about:
        "A long, low cabinet for under the TV, built like the ones in the living rooms we make: doors in pairs that open with a push, the grain running on from one door to the next, a shelf behind each pair and holes at the back for the wires. It stands on a dark plinth set back, so it seems to float.",
      details: ["Doors in pairs, push to open, soft-close", "The grain runs on across the doors", "A shelf behind each pair", "Holes at the back for the wires", "On a plinth set back 3 in"],
      note: "",
      photos: photos("media-console", "walnut", "media console with doors in pairs on a dark plinth", { ...VIEWS, open: "a door open", room: "under a TV" }),
      sizes: sizes([
        [60, 18, 24, 1900],
        [72, 18, 24, 2200],
        [84, 18, 24, 2500],
        [96, 18, 24, 2800],
      ]),
      size: "72",
      colors: COLORS,
      color: "walnut",
      options: [],
      drawing: "console",
      projects: ["walnut-bar-bookcase", "black-bar-wall", "oak-bookcase"],
      shown: true,
    },
    {
      id: "sideboard",
      slug: "sideboard",
      name: "Sideboard",
      plural: "Sideboards",
      category: "living",
      line: "Doors set in a frame, and a ledge along the back of its top.",
      about:
        "Drawn after the long black oak cabinet we built for a dining room in Reseda. The doors sit inside a frame, flush with it, and open with a push; the top has a low ledge along the back so nothing slides behind. For a dining room, a hall, or under a window.",
      details: ["Doors set flush in a frame, push to open", "A ledge along the back of the top", "A shelf behind each pair of doors", "On a toe kick set back from the doors", "Plywood box, every edge banded"],
      note: "",
      photos: photos("sideboard", "black", "sideboard with doors set in a frame and a ledge at the back", { ...VIEWS, open: "a door open", room: "in a dining room" }),
      sizes: sizes([
        [60, 18, 34, 2400],
        [72, 18, 34, 2800],
        [84, 18, 34, 3200],
      ]),
      size: "72",
      colors: COLORS,
      color: "black",
      options: [],
      drawing: "sideboard",
      projects: ["black-bar-wall", "walnut-bar-bookcase", "oak-bookcase"],
      shown: true,
    },
    {
      id: "bar-cabinet",
      slug: "bar-cabinet",
      name: "Bar cabinet",
      plural: "Bar cabinets",
      category: "living",
      line: "Black glass doors over two drawers, lit inside.",
      about:
        "Drawn after the lit glass bar cabinet we built in Glendale. Two tall glass doors in thin black frames, glass shelves lit from the sides, and two wide drawers below for what pours and what's poured into. We wire the light to a switch inside.",
      details: ["Glass doors in black metal frames", "Glass shelves, lit from the sides", "Two drawers below, soft-close", "Black bar pulls on the drawers", "The light wired to a switch inside"],
      note: "The bottles and glasses are there for scale; they're not included.",
      photos: photos("bar-cabinet", "oak", "bar cabinet with black glass doors over two drawers", { ...VIEWS, open: "lit inside", room: "in a dining room" }),
      sizes: sizes([
        [30, 16, 72, 2600],
        [36, 16, 72, 2900],
      ]),
      size: "36",
      colors: COLORS,
      color: "oak",
      options: [],
      drawing: "bar",
      projects: ["glass-bar-cabinet", "walnut-bar-bookcase", "black-bar-wall"],
      shown: true,
    },
  ],
};
