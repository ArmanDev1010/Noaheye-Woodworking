// His jobs, from his Instagram (12-05): the reels' covers at their largest
// (the 1272px ones trimmed of Instagram's rounded corners; the white oak
// kitchen also of the studio lights over it). Not the three posts Instagram
// marks "AI content", nor the walnut desk (a collage with other accounts'
// names on it). Ask Tigran for the originals, and for each job's place.
// `title` and `detail` are read from the photos: his to check.
// `focus`: the object-position that keeps the cabinets in a cropped frame.
// `hero`: big enough for the homepage's frame (the two 640px ones are soft
// there; they wait for a smaller use). The first is from the photos he sent
// through Dropbox (12-10: IMG_1095, the homepage's hero since; colors turned
// to sRGB, its location data taken out).
export const JOBS = [
  {
    id: "white-charcoal",
    src: "/images/jobs/white-charcoal-kitchen.jpg",
    width: 4032,
    height: 3024,
    title: "White and charcoal kitchen",
    detail: "Handleless charcoal drawers, white wall cabinets to the ceiling and a waterfall island",
    alt: "A kitchen with white wall cabinets to the ceiling, charcoal handleless drawers, a white stone waterfall island under three crystal pendants, and a herringbone oak floor",
    focus: "50% 50%",
    hero: true,
  },
  {
    id: "black-gloss",
    src: "/images/jobs/black-gloss-kitchen.jpg",
    width: 1272,
    height: 2299,
    title: "Black gloss kitchen",
    detail: "Tall high-gloss cabinets around two built-in ovens",
    alt: "A kitchen with black high-gloss tall cabinets, two built-in ovens and a stone-topped island with brass stools",
    focus: "50% 58%",
    hero: true,
  },
  {
    id: "walnut-chevron",
    src: "/images/jobs/walnut-chevron-kitchen.jpg",
    width: 1080,
    height: 1920,
    title: "Walnut chevron kitchen",
    detail: "Walnut doors laid in a chevron over handleless base cabinets",
    alt: "Walnut wall cabinets laid in a chevron over a black stone backsplash, above gray handleless base cabinets with lit channels",
    focus: "50% 40%",
    hero: true,
  },
  {
    id: "white-oak",
    src: "/images/jobs/white-oak-kitchen.jpg",
    width: 1272,
    height: 2089,
    title: "White oak kitchen",
    detail: "Flat white oak doors and open corner shelves",
    alt: "A white oak kitchen with flat doors, a built-in oven and open shelves in the corner",
    focus: "50% 12%",
    hero: true,
  },
  {
    id: "taupe-gloss",
    src: "/images/jobs/taupe-gloss-kitchen.jpg",
    width: 640,
    height: 1136,
    title: "Taupe gloss kitchen",
    detail: "Tall high-gloss cabinets with a built-in coffee machine",
    alt: "Taupe high-gloss tall cabinets with a built-in coffee machine beside a dark gloss island with a white stone top",
    focus: "62% 50%",
    hero: false,
  },
  {
    id: "media-wall",
    src: "/images/jobs/media-wall.jpg",
    width: 640,
    height: 696,
    title: "Media wall",
    detail: "Wood panels around a fireplace, a TV and lit shelves",
    alt: "A media wall of light wood panels with a fireplace, a TV and lit open shelves",
    focus: "52% 50%",
    hero: false,
  },
];

export const HERO_JOBS = JOBS.filter((j) => j.hero);
