// The shop's page words (Tigran's email, point 6: "add a shop section with
// set-size items, like desks, vanities and nightstands"; 12-22): its hero,
// and since 12-23 (the shop as a store) the projects shown on it. The
// pieces themselves, their photos, sizes, colors and prices are his to keep
// at /admin/shop (lib/shop/fields, lib/shop/defaults).
// The words are ours, for Tigran to check. Safe in the browser.

import { pluralOf } from "@/lib/shop/fields";

// The shop's hero: his long black cabinet in Reseda (IMG_9098; 3200px, no
// metadata, its wall cleaned: see `left`), its doors and edges traced on a 2000px copy (`lines`, in that
// copy's pixels: scratchpad shop/prof.cjs, rough.cjs, snap, rect.cjs).
export const SHOP_HERO = {
  src: "/images/shop/credenza-hero.jpg",
  w: 2000,
  h: 1500,
  // where its top is (the ledge, at the left), in those pixels: the words stay above it
  top: 757,
  alt: "A long low cabinet in black-stained wood, eight doors in pairs, under a bare white wall",
  // the plain wall kept clean (the user, 12-23: "I would like that wall to
  // be like a background… we can alter this"): the thermostat and the
  // light switch at its right, and the room's corner, the side wall and the
  // curtain over the cabinet's left end, filled from the wall round them
  // (scratchpad h7/retouch.cjs); the cabinet and the floor untouched. Shown
  // from `left` to `right` at most: the cabinet's two ends (the curtain is
  // left of it under the counter, a wall's edge and a window right of it).
  left: 108,
  right: 1755,
  // its middle, kept in the middle where the photo is wider than the hero
  focus: 910,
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

// His projects on the shop's page (12-23, Shop/ShopProjects; the user:
// "make sure those images look good"): his bar cabinet, oak vanity and
// wardrobe wall, a project each for the shop's living, bathroom and bedroom
// pieces, by the project's address; `photo` the one shown (its index),
// `focus` where the square keeps. One he hides gives its place to his
// next shown project.
export const SHOP_PROJECTS = [
  { slug: "glass-bar-cabinet", photo: 0, focus: "50% 40%" },
  { slug: "oak-vanity", photo: 0, focus: "50% 50%" },
  { slug: "black-glass-wardrobe", photo: 0, focus: "50% 50%" },
];
