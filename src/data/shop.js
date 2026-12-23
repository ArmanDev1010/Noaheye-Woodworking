// The shop's page words (Tigran's email, point 6: "add a shop section with
// set-size items, like desks, vanities and nightstands"; 12-22): its hero,
// and since 12-23 (the shop as a store) the jobs its pieces are drawn from
// and the banner for another size. The pieces themselves, their photos, sizes, colors and
// prices are his to keep at /admin/shop (lib/shop/fields, lib/shop/defaults).
// The words are ours, for Tigran to check. Safe in the browser.

import { pluralOf } from "@/lib/shop/fields";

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
  // beside it from 1080px, under it on a phone and a tablet (the user's
  // review of 12-23, point 1: "simillar to the nixon watch website… on the
  // right side there are 2 more images… clean looking images"): two studio
  // pictures of the shop's pieces, made in Gemini from the prompts page
  // ("hero-1", "hero-2"; lib/shop heroShots), each a way to its piece. Till
  // they come (and at launch, as samples), the piece's drawing.
  side: [
    { n: 1, item: "nightstand", color: "walnut", alt: "A walnut nightstand with two drawers and round walnut knobs" },
    { n: 2, item: "dresser", color: "oak", alt: "Close up, the top corner of a white oak dresser, its drawers and round oak knobs" },
  ],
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

// The shop's words for Google (the user's review, point 4: rank for
// "custom furniture in los angeles"): its pieces named in a line, the
// first five ("Nightstands, dressers, desks, floating vanities and media
// consoles"), "and more" past them.
export function piecesLine(items, max = 5) {
  const names = items.map((i) => pluralOf(i).toLowerCase());
  if (!names.length) return "";
  const list = names.length > max ? [...names.slice(0, max), "more"] : names;
  const line = list.length > 1 ? `${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}` : list[0];
  return line[0].toUpperCase() + line.slice(1);
}

// Drawn from our jobs (12-23, as Mr Porter sets two stories side by side):
// three pieces of the shop next to the job each was drawn from, his own
// photos (no metadata; the desk's framed photos blurred). `item` the
// piece's id: a story whose piece isn't shown is left out.
export const SHOP_STORIES = [
  {
    item: "desk",
    src: "/images/rooms/office.jpg",
    w: 1500,
    h: 2000,
    alt: "A light oak desk we built in Burbank, with drawers in each pedestal, a wide drawer over the knee space and brass knobs",
    where: "A home office in Burbank",
    title: "Our desk, drawn from this one",
    link: "Shop the desk",
  },
  {
    item: "vanity",
    src: "/images/projects/white-floating-vanity/1.jpg",
    w: 2000,
    h: 2667,
    alt: "A long white floating vanity we built in Northridge, with two vessel sinks, black faucets and drawers opened by black channels",
    where: "A bathroom in Northridge",
    title: "The floating vanity, black channels and all",
    link: "Shop the vanity",
  },
  {
    item: "bar-cabinet",
    src: "/images/projects/glass-bar-cabinet/1.jpg",
    w: 2000,
    h: 2667,
    alt: "A tall bar cabinet we built in Glendale, with black-framed glass doors over lit glass shelves",
    where: "A living room in Glendale",
    title: "The bar cabinet, with its lit glass shelves",
    link: "Shop the bar cabinet",
  },
];

// The wide banner after every piece (12-23, Shop/CustomBanner): his light
// oak double vanity in Reseda (IMG_8470, the project black-and-oak-vanities)
// at its full 3024px, cut under the vanity's base; no metadata.
export const CUSTOM_BANNER = {
  src: "/images/shop/custom-vanity.jpg",
  w: 3024,
  h: 3100,
  alt: "A long light oak double vanity we built in Reseda, with rows of drawers under a white stone top, two brass faucets and brass wall lights on a white wall",
};

// The banner for what isn't here (12-23, Mr Porter's wide banner): his
// walnut bar wall in Burbank, the hero of the built-ins page.
export const SHOP_BANNER = {
  src: "/images/services/bar-bookcase.jpg",
  w: 3200,
  h: 2260,
  alt: "A walnut bar wall and bookcase we built in Burbank, up into the gabled ceiling, with shelves of bottles and books over doors along the base",
};
