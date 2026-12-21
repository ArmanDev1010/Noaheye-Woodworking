import { HOME_ROOMS } from "@/data/homeRooms";
import { SERVICE_NAV } from "@/data/serviceNav";

// A page for each room Noaheye builds for (12-20, Tigran's point 7; the
// user: "The services we have just create pages for them. Please have a Hero
// with a image background… as much SEO optimized as we can"). Served at the
// words people search for (Google's suggestions, 12-20: "custom kitchen
// cabinets los angeles", "custom closets los angeles", "custom bathroom
// vanities los angeles", "custom laundry room cabinets", "custom built ins
// los angeles"; 12-20 the home office: "custom home office cabinets"), by
// app/(site)/[slug] (Services/ServicePage).
//
// Each hero is the photo of his the homepage's card for that room shows
// (data/homeRooms.js), from his original at 3200px (public/images/services,
// sRGB, no metadata), with the same traced lines: they're in the 2000px
// copy's pixels, and the shape is the same. Since 12-21 the closet, the
// laundry room and the built-ins have their own photos (the user's picks)
// and their own lines (`photo` with its size and `lines`, traced on the
// 2000px copy as the cards' were: the scratchpad's sv21/). The home office's (12-20, the
// user: "Why doesnt the Home office not have a dedicated page?") is his oak
// desk in Burbank, the clients' framed photos and letter on it blurred: it's
// the only office in his photos (IMG_2173 is a render, IMG_7326 has no
// camera data).
//
// The words are ours, written from what the site already says is true (the
// CNC, the shop, the free measure, the planner, the materials he offers at
// /admin/prices) and what his photos show: Tigran to check.
//
//   slug      the page's path (data/serviceNav, with its name)
//   room      the Start dialog's room (data/start.js), the homepage's card
//   service   the Projects page's room (lib/projects/fields SERVICES)
//   name      the page's name in the navbar, the footer and the crumbs
//   kind      the planner's room (data/roomLayouts.js) for the layouts
//   meta      the tab's title (whole, 60 characters at most) and Google's
//             description (160 at most)
//   photo     the hero's photo; `lines` come from the homepage's card
//   planner   its live planner's words (Home/PlannerLive, its room from
//             lib/plannerDemo by `kind`): `what` it shows ("Turn this…",
//             "Estimate for this…"), `cost` (the cost question's example),
//             `without` (what that estimate leaves out)

const roomCard = (room) => HOME_ROOMS.find((r) => r.room === room);

const PAGES = [
  {
    room: "kitchen",
    service: "kitchen",
    noun: "kitchen",
    plural: "kitchens",
    kind: "kitchen",
    meta: {
      title: "Custom Kitchen Cabinets in Los Angeles | Noaheye",
      description:
        "Custom kitchen cabinets drawn to your walls, cut on our CNC and built in our Los Angeles shop, then installed. Slab, Shaker or handleless. Free in-home measure.",
    },
    h1: "Custom kitchen cabinets",
    lede: "Drawn to your kitchen's walls, cut on our CNC and built in our Los Angeles shop, then installed by us. Slab, Shaker or handleless, in wood or paint.",
    photo: {
      src: "/images/services/kitchen.jpg",
      alt: "A light oak handleless kitchen we built in Studio City, with lit glass-door wall cabinets, a stone hood over the range and a large window over the sink",
    },
    layouts: {
      title: "The five shapes most kitchens take",
      line: "Yours is drawn to its own walls, but most kitchens we build start as one of these.",
      notes: {
        "one-wall": "For a narrow room, a studio or an open plan: the fridge, the range and the sink on one wall, cabinets over them.",
        galley: "Two runs facing each other with a walkway between, so the sink and the range are a step apart.",
        "l-shape": "Two walls meeting in a corner, the rest of the room left open, often for a table.",
        "l-island": "An L with an island in front of it: more counter, more drawers, and somewhere to sit.",
        "u-shape": "Cabinets on three walls: the most counter and storage a room will hold.",
      },
    },
    projectsTitle: "Kitchens we've built",
    planner: { what: "kitchen", cost: "the kitchen", without: "countertops and appliances aren't in it" },
  },
  {
    room: "closet",
    service: "closet",
    noun: "closet",
    plural: "closets",
    kind: "closet",
    meta: {
      title: "Custom Closets & Wardrobes in Los Angeles | Noaheye",
      description:
        "Custom walk-in closets, reach-ins and wardrobe walls, drawn to your room and built in our Los Angeles shop: hanging, drawers and shelves where you need them.",
    },
    h1: "Custom closets & wardrobes",
    lede: "Walk-ins, reach-ins and wardrobe walls, drawn to your room and built in our Los Angeles shop: long and double hanging, drawers and shelves where your things go.",
    // 12-21, the user's pick (IMG_9968); the person taking it, reflected in the gloss drawer, blurred
    photo: {
      src: "/images/services/closet-walk-in.jpg",
      w: 2000,
      h: 1500,
      focus: "50% 55%",
      phone: "52% 50%",
      alt: "A white walk-in closet we built in North Hollywood: open shelves on both sides, long and double hanging across the back and a stack of drawers in the middle",
    },
    lines: [
      [638, 421, 661, 1127], [868, 421, 876, 1127], [1080, 421, 1074, 1127], [1293, 421, 1274, 1127], [649, 416, 1281, 428], [654, 515, 1276, 523],
      [654, 843, 872, 842], [1079, 841, 1276, 839], [882, 836, 1069, 834], [882, 906, 1069, 903], [882, 973, 1069, 970], [882, 1039, 1069, 1036],
      [654, 1125, 1276, 1112], [394, 296, 449, 1329], [505, 372, 541, 1187], [398, 444, 505, 482], [409, 572, 509, 596], [416, 730, 513, 720],
      [427, 892, 518, 860], [424, 1012, 519, 962], [443, 1178, 521, 1099], [505, 370, 567, 414], [505, 503, 637, 530], [1534, 301, 1488, 1300],
      [1419, 393, 1386, 1167], [1417, 498, 1527, 452], [1418, 609, 1524, 591], [1413, 727, 1514, 725], [1407, 853, 1506, 892], [1399, 1026, 1491, 1097],
      [1415, 393, 1530, 318], [1333, 536, 1416, 507], [395, 290, 506, 369], [1403, 927, 1502, 978], [1397, 1099, 1483, 1181],
    ],
    layouts: {
      title: "Three ways to lay out a closet",
      line: "A closet is drawn to its own walls and to what you keep in it, but most start as one of these.",
      notes: {
        "reach-in": "One wall behind closet doors: drawers, double hanging for shirts and long hanging for dresses and coats.",
        "walk-in-l": "Two walls round a corner, the rest of the room left to walk in and dress.",
        "walk-in-u": "Every wall but the door's: hanging, drawers and shelves for shoes and folded clothes.",
      },
    },
    projectsTitle: "Closets we've built",
    planner: { what: "closet", cost: "the walk-in closet", without: null },
  },
  {
    room: "vanity",
    service: "vanity",
    noun: "vanity",
    plural: "vanities",
    kind: "vanity",
    meta: {
      title: "Custom Bathroom Vanities in Los Angeles | Noaheye",
      description:
        "Custom bathroom vanities, single or double, floating or standing, with linen cabinets to match: drawn to your bathroom and built in our Los Angeles shop.",
    },
    h1: "Custom bathroom vanities",
    lede: "Single or double, floating or standing, with a linen cabinet to match: drawn to your bathroom, built in our Los Angeles shop and installed by us.",
    photo: {
      src: "/images/services/vanity.jpg",
      alt: "An L-shaped oak Shaker double vanity we built in Santa Clarita, with white tops, arched mirrors and a tall oak linen cabinet in the corner",
    },
    layouts: {
      title: "The three vanities we build most",
      line: "Your vanity is drawn to the bathroom's walls and plumbing, but most start as one of these.",
      notes: {
        single: "A sink between two stacks of drawers, for a guest bath or a powder room.",
        double: "Two sinks with drawers between them, so two people can get ready at once.",
        floating: "Off the floor, with a tall linen cabinet beside it and storage over the toilet.",
      },
    },
    projectsTitle: "Vanities we've built",
    planner: { what: "vanity", cost: "the double vanity", without: "countertops, sinks, faucets and mirrors aren't in it" },
  },
  {
    room: "laundry",
    service: "laundry",
    noun: "laundry room",
    plural: "laundry rooms",
    kind: "laundry",
    meta: {
      title: "Custom Laundry Room Cabinets in Los Angeles | Noaheye",
      description:
        "Custom laundry room cabinets built around your washer and dryer: cabinets over the machines, tall storage, a sink and a folding counter, made in our LA shop.",
    },
    h1: "Custom laundry room cabinets",
    lede: "Built around your washer and dryer, side by side or stacked: cabinets over the machines, tall storage beside them, a sink and somewhere to fold.",
    // 12-21, the user's pick (IMG_0343); the person taking it, reflected in the dryer's glass, blurred
    photo: {
      src: "/images/services/laundry-stacked.jpg",
      w: 2000,
      h: 1500,
      focus: "50% 50%",
      phone: "40% 50%",
      alt: "A laundry room we built in Arcadia: two stacked washer and dryer pairs under oak cabinets, with tall oak cabinets beside them up to the ceiling",
    },
    lines: [
      [85, 46, 1395, 300], [119, 272, 1010, 389], [613, 152, 615, 335], [608, 338, 625, 1344], [206, 884, 602, 872], [206, 914, 602, 898],
      [650, 870, 960, 860], [650, 896, 960, 884], [1015, 229, 965, 1256], [1214, 265, 1133, 1235], [1394, 295, 1290, 1218], [965, 1259, 1290, 1208],
      [1720, 141, 1505, 1437], [1397, 298, 1713, 136], [1718, 96, 1982, 179], [1984, 182, 1724, 1431], [79, 49, 105, 274], [1295, 1216, 1500, 1443],
      [1503, 1497, 1724, 1431],
    ],
    layouts: {
      title: "Two ways to lay out a laundry room",
      line: "Every laundry room is drawn to its machines and its walls, but most start as one of these.",
      notes: {
        "side-by-side": "The washer and dryer side by side, cabinets over them, a sink, and a tall cabinet for the broom and the ironing board.",
        folding: "The machines on one wall, a sink and a long counter for folding on the next.",
      },
    },
    projectsTitle: "Laundry rooms we've built",
    planner: { what: "laundry room", cost: "the laundry room", without: "the washer, the dryer, countertops and the sink aren't in it" },
  },
  {
    room: "media",
    service: "media",
    noun: "built-in",
    plural: "built-ins",
    kind: "ent",
    meta: {
      title: "Custom Built-Ins, Bars & TV Walls in Los Angeles | Noaheye",
      description:
        "Custom built-ins for the rooms you live in: TV walls, bar cabinets, wine storage and shelves, drawn to your wall and built in our Los Angeles shop.",
    },
    h1: "Custom built-ins & bars",
    lede: "TV walls, bar cabinets, wine storage and shelves for the rooms you live in: drawn to your wall, built in our Los Angeles shop and installed by us.",
    // 12-21, the user's pick (IMG_9183), its perspective set upright (the user: "looking kind of rotated"); the TV and the family photos blurred
    photo: {
      src: "/images/services/bar-bookcase.jpg",
      w: 2000,
      h: 1413,
      focus: "50% 45%",
      phone: "50% 50%",
      alt: "A walnut bar wall and bookcase we built in Burbank, up into the gabled ceiling: shelves for bottles and books, a framed TV and doors along the base",
    },
    lines: [
      [352, 264, 1869, 264], [348, 165, 1054, 45], [1115, 24, 1865, 171], [1055, 40, 1053, 262], [1115, 40, 1114, 262], [363, 167, 363, 1069],
      [601, 456, 598, 1060], [857, 79, 855, 1060], [1376, 75, 1378, 1060], [1626, 470, 1626, 862], [1870, 171, 1868, 1060], [352, 470, 1869, 470],
      [352, 587, 854, 585], [352, 736, 854, 736], [352, 863, 854, 863], [854, 639, 1366, 638], [1366, 587, 1869, 587], [1366, 734, 1869, 737],
      [1366, 862, 1869, 863], [890, 735, 1331, 735], [890, 984, 1331, 984], [903, 722, 903, 981], [1334, 722, 1333, 981], [256, 1072, 1925, 1072],
      [686, 1088, 686, 1350], [831, 1088, 830, 1350], [971, 1088, 971, 1350], [1107, 1088, 1107, 1350], [1247, 1088, 1247, 1350], [1390, 1088, 1390, 1350],
      [1530, 1088, 1530, 1350], [1738, 1088, 1741, 1350], [688, 1357, 1738, 1354], [473, 1088, 473, 1272], [254, 1088, 254, 1272],
    ],
    layouts: {
      title: "Two ways to build a TV wall",
      line: "A built-in is drawn to its own wall. These are two we often start from.",
      notes: {
        towers: "A low console under the TV, a tall cabinet each side and a bridge of cabinets over it.",
        floating: "A console off the floor with open shelves over its ends: light, on a wall that's mostly TV.",
      },
    },
    projectsTitle: "Built-ins we've built",
    planner: { what: "TV wall and bar", cost: "the TV wall and bar", without: "the TV, the beverage fridge, countertops and the sink aren't in it", cta: "Draw my built-ins in 3D" },
  },
  {
    room: "office",
    service: "office",
    noun: "home office",
    plural: "home offices",
    kind: "office",
    meta: {
      title: "Custom Home Office Cabinets in Los Angeles | Noaheye",
      description:
        "Custom home office desks, drawers, bookshelves and cabinets, drawn to your room and the way you work, built in our Los Angeles shop and installed by us.",
    },
    h1: "Custom home office cabinets",
    lede: "Desks with drawers each side, bookshelves and cabinets over the desk: drawn to your room and the way you work, built in our Los Angeles shop and installed by us.",
    photo: {
      src: "/images/services/office.jpg",
      alt: "A light oak desk we built in Burbank, with four drawers in each pedestal, a wide drawer over the knee space and brass knobs",
    },
    layouts: {
      title: "Two ways to lay out a home office",
      line: "A home office is drawn to its own walls and the way you work, but most start as one of these.",
      notes: {
        "desk-wall": "The desk between two stacks of drawers, a tall cabinet at each end and shelves over the desk: one wall that does it all.",
        "desk-books": "The desk on one wall and open bookshelves on the next, for a room that's an office and a library.",
      },
    },
    projectsTitle: "Home offices we've built",
    planner: { what: "home office", cost: "the home office", without: "the desk top isn't in it" },
  },
];

// the hero's photo: his original at 3200px, the card's lines and crops
export const SERVICE_PAGES = PAGES.map((p) => {
  const card = roomCard(p.room);
  const big = p.photo.src;
  const { slug, name } = SERVICE_NAV[p.room];
  return {
    ...p,
    slug,
    name,
    photo: { ...card.photo, ...p.photo, src: big },
    lines: p.lines ?? card.lines,
    card,
  };
});

export const servicePage = (slug) => SERVICE_PAGES.find((p) => p.slug === slug) ?? null;
export const servicePageFor = (room) => SERVICE_PAGES.find((p) => p.room === room) ?? null;

// room → its page's path, for the cards, the navbar and the footer
export function serviceLinks() {
  return Object.fromEntries(SERVICE_PAGES.map((p) => [p.room, `/${p.slug}`]));
}

// ── the questions ──────────────────────────────────────────────────────
// Answered only from what's true on the site; in an answer {{words}} opens
// the Start dialog with the page's room, {{words|/path}} is a link.

const list = (names) =>
  names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} or ${names[names.length - 1]}`;
const lower = (items) => items.map((m) => m.label.toLowerCase());

// `example`: the page's live planner room as priced ({ count, box, doors,
// range }) or null; `choices`: the materials offered, or null
export function serviceFaqs(page, { example = null, choices = null } = {}) {
  const boxes = choices?.box?.length ? lower(choices.box) : null;
  const doors = choices?.doors?.length ? lower(choices.doors) : null;
  const design = `/design?room=${page.room === "media" ? "ent" : page.room}`;
  // "As a guide, the walk-in closet in our 3D planner on this page…"
  const guide = (start) =>
    example && page.planner
      ? `${start} As a guide, ${page.planner.cost} in our 3D planner on this page, ${example.count} cabinets with ${example.box} boxes and ${example.doors} doors, comes to about ${example.range} made in our shop, delivered and installed${page.planner.without ? `; ${page.planner.without}` : ""}.`
      : start;

  const cost = {
    kitchen: {
      q: "How much do custom kitchen cabinets cost in Los Angeles?",
      a: example
        ? `It depends on the size of the kitchen, how many cabinets it takes and what they're made of. As a guide, the kitchen in our 3D planner on this page, ${example.count} cabinets and panels with ${example.box} boxes and ${example.doors} doors, comes to about ${example.range} made in our shop, delivered and installed; countertops and appliances aren't in it. {{Draw your own kitchen|${design}}} to see an estimate for yours, and after a free measure we confirm your exact price.`
        : `It depends on the size of the kitchen, how many cabinets it takes and what they're made of. {{Draw your kitchen in our 3D planner|${design}}} to see an estimate as you design, and after a free measure we confirm your exact price.`,
    },
    closet: {
      q: "How much does a custom closet cost?",
      a: example
        ? `${guide("It depends on its size, what goes in it (drawers take more work than hanging) and what it's made of.")} {{Draw your own closet|${design}}} to see an estimate for yours, and after a free measure we confirm your exact price.`
        : `It depends on its size, what goes in it (drawers take more work than hanging) and what it's made of. {{Draw your closet in our 3D planner|${design}}} to see an estimate as you design, and after a free measure we confirm your exact price.`,
    },
    vanity: {
      q: "How much does a custom bathroom vanity cost?",
      a: example
        ? `${guide("It depends on its width, how many drawers and doors it has and what it's made of.")} {{Draw your own vanity|${design}}} to see an estimate for yours, and after a free measure we confirm your exact price.`
        : `It depends on its width, how many drawers and doors it has and what it's made of. {{Draw your vanity in our 3D planner|${design}}} to see an estimate as you design, and after a free measure we confirm your exact price.`,
    },
    laundry: {
      q: "How much do custom laundry room cabinets cost?",
      a: example
        ? `${guide("It depends on the size of the room, how many cabinets it takes and what they're made of.")} {{Draw your own laundry room|${design}}} to see an estimate for yours, and after a free measure we confirm your exact price.`
        : `It depends on the size of the room, how many cabinets it takes and what they're made of. {{Draw your laundry room in our 3D planner|${design}}} to see an estimate as you design, and after a free measure we confirm your exact price.`,
    },
    office: {
      q: "How much does a custom home office cost?",
      a: example
        ? `${guide("It depends on the size of the wall, how many drawers, shelves and cabinets it takes and what they're made of.")} {{Draw your own home office|${design}}} to see an estimate for yours, and after a free measure we confirm your exact price.`
        : `It depends on the size of the wall, how many drawers, shelves and cabinets it takes and what they're made of. {{Draw your home office in our 3D planner|${design}}} to see an estimate as you design, and after a free measure we confirm your exact price.`,
    },
    media: {
      q: "How much does a custom built-in cost?",
      a: example
        ? `${guide("It depends on the wall's size, how many cabinets and shelves it takes and what they're made of.")} {{Draw your own|${design}}} to see an estimate for yours, and after a free measure we confirm your exact price.`
        : `It depends on the wall's size, how many cabinets and shelves it takes and what they're made of. {{Draw yours in our 3D planner|${design}}} to see an estimate as you design, and after a free measure we confirm your exact price.`,
    },
  }[page.room];

  const own = {
    kitchen: [
      {
        q: "What's the difference between custom and stock kitchen cabinets?",
        a: "Stock cabinets come in set widths, and fillers close the gaps between them and your walls. Ours are drawn to the measurements we take at your home, so each cabinet is the width the room needs, and the doors, finish and inside are the ones you pick.",
      },
      {
        q: "Can you build handleless (Gola) kitchen cabinets?",
        a: "Yes. Instead of pulls, a channel runs under the countertop and between the drawers, and you open each door and drawer by its edge. In our 3D planner any design switches between pulls and handleless, with the estimate following.",
      },
      {
        q: "Are countertops and appliances part of the price?",
        a: "Our estimates and prices are for the cabinets and panels, made in our shop, delivered and installed. Countertops, appliances, sinks and faucets aren't in them; we draw the cabinets around the ones you choose.",
      },
    ],
    closet: [
      {
        q: "Do you build walk-in closets and wardrobe walls?",
        a: "Both, and reach-ins too. A walk-in is drawn round its walls, with room left to dress; a wardrobe wall is a run of tall cabinets with doors, like the lit glass wardrobes at the top of this page.",
      },
      {
        q: "What can go inside a custom closet?",
        a: "Long hanging for dresses and coats, double hanging for shirts, drawers, open shelves for shoes and folded clothes, glass doors, and lights inside. Tell us what you keep and we draw it in.",
      },
      {
        q: "Can a closet fit an odd corner or a low ceiling?",
        a: "Yes. Every closet is drawn to the measurements we take at your home, so it's made for that room's walls, corners and ceiling.",
      },
    ],
    vanity: [
      {
        q: "Floating or standing vanity: which is better?",
        a: "A floating vanity hangs on the wall and leaves the floor clear, which makes a small bathroom feel bigger and is easy to clean under. A standing one sits on the floor and holds a little more. We build both, to your bathroom's size.",
      },
      {
        q: "Can you build a linen cabinet to match?",
        a: "Yes: a tall linen cabinet beside the vanity, or one over the toilet, in the same doors and finish, like the oak linen cabinet at the top of this page.",
      },
      {
        q: "Are the top, sink and faucet part of the price?",
        a: "Our estimates and prices are for the vanity and its cabinets, made in our shop, delivered and installed. The top, sink and faucet aren't in them; we draw the vanity around the ones you choose.",
      },
    ],
    laundry: [
      {
        q: "Can you build around a stacked washer and dryer?",
        a: "Yes, like the laundry room at the top of this page: tall cabinets each side of the stack and one over it, up to the ceiling. Side by side machines get cabinets over them and a counter if you want one.",
      },
      {
        q: "How do you make sure the machines fit?",
        a: "At the free measure we note your machines' sizes and where their hookups are, and the cabinets are drawn around them.",
      },
    ],
    media: [
      {
        q: "Can you build a bar with a wine fridge?",
        a: "Yes, like the bar wall at the top of this page: base cabinets around a wine fridge, a tower of wine racks and floating shelves, all in black oak.",
      },
      {
        q: "What goes into a TV wall?",
        a: "A console under the TV for what plugs into it, tall cabinets or open shelves each side, and cabinets over it: doors where you want things out of sight, shelves where you want them shown.",
      },
    ],
    office: [
      {
        q: "Can you build a desk with drawers on both sides?",
        a: "Yes, like the oak desk at the top of this page: a stack of drawers at each end, a wide drawer over the knee space, made to the width of your wall.",
      },
      {
        q: "Can a home office have bookshelves and cabinets too?",
        a: "Yes: open shelves or cabinets over the desk, bookshelves beside it and tall cabinets for paper and a printer, in the same doors and finish. Tell us how you work and we draw it in.",
      },
      {
        q: "Can you fit a desk into a nook or a closet?",
        a: "Yes. Every desk is drawn to the measurements we take at your home, so it's made for the nook, closet or wall it goes in.",
      },
    ],
  }[page.room];

  return [
    cost,
    ...own,
    {
      q: `What are your ${page.plural === "built-ins" ? "built-ins" : `${page.noun} cabinets`} made of?`,
      a: `${boxes ? `Boxes in ${list(boxes)}; doors and drawer fronts in ${list(doors)}. ` : ""}Every part is cut on our CNC from the drawings of your room and assembled in our Los Angeles shop. Doors can be flat slab, Shaker, handleless or glass, and at the measure we bring samples.`,
    },
    {
      q: "Do you install them yourselves?",
      a: `Yes. We measure your home, draw every cabinet, cut and build it in our shop, then bring it to you, set it level and fit it to your walls. {{Book your free measure}}.`,
    },
  ];
}
