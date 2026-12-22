// The shop's page words (Tigran's email, point 6: "add a shop section with
// set-size items, like desks, vanities and nightstands"; 12-22): its hero
// and its questions. The pieces themselves, their photos, sizes, colors and
// prices are his to keep at /admin/shop (lib/shop/fields, lib/shop/defaults).
// The words are ours, for Tigran to check. Safe in the browser.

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
