// The homepage's rooms (Home/Rooms, 12-11): what Noaheye builds, each with
// one of Tigran's own photos and our drawing of that kind of room. The
// kitchen, closet and vanity are jobs on the Projects page (`project`: its
// id; the homepage links to it while it's shown there). The laundry room and
// the bar wall are from the photos he sent through Dropbox (IMG_7656,
// IMG_1016): sRGB, 2000px, no location data (the scratchpad's
// home/convert.cjs). Home offices and media walls wait for a photo of his
// that shows only the work (the desk photos show the client's family
// pictures). `room`: the Start dialog's room (and drawing) it opens with;
// `build`: the doors and wood the drawing takes on when pointed at, the
// nearest to the photo's. The titles are what people search for ("kitchen
// cabinets los angeles", "custom closets los angeles"…). `focus`: where the
// photo is cropped round, on a computer and on a phone.
export const HOME_ROOMS = [
  {
    room: "kitchen",
    title: "Kitchen cabinets",
    line: "Cabinets, islands and pantries",
    project: "light-oak-kitchen",
    build: { style: "slab", finish: "oak" },
    photo: {
      src: "/images/projects/light-oak-kitchen/1.jpg",
      w: 2000,
      h: 1500,
      focus: "50% 62%",
      phone: "38% 60%",
      alt: "A light oak handleless kitchen with lit glass-door wall cabinets, a stone hood over a range and a large picture window over the sink",
    },
  },
  {
    room: "closet",
    title: "Closets & wardrobes",
    line: "Walk-ins, reach-ins and wardrobe walls",
    project: "lit-glass-closet",
    build: { style: "slab", finish: "oak" },
    photo: {
      src: "/images/projects/lit-glass-closet/1.jpg",
      w: 1500,
      h: 2000,
      focus: "50% 40%",
      phone: "50% 40%",
      alt: "A wall of tall glass-door wardrobes with bronze frames, lit inside by LED strips, showing hanging clothes, shelves and drawers in oak",
    },
  },
  {
    room: "vanity",
    title: "Bathroom vanities",
    line: "Floating or standing, with storage",
    project: "oak-vanity",
    build: { style: "shaker", finish: "oak" },
    photo: {
      src: "/images/projects/oak-vanity/1.jpg",
      w: 1500,
      h: 2000,
      focus: "50% 64%",
      phone: "50% 60%",
      alt: "An L-shaped oak Shaker double vanity with white tops, arched mirrors and a tall oak linen cabinet in the corner",
    },
  },
  {
    room: "laundry",
    title: "Laundry rooms",
    line: "Storage over and around the machines",
    build: { style: "slab", finish: "oak" },
    photo: {
      src: "/images/rooms/laundry.jpg",
      w: 1500,
      h: 2000,
      focus: "50% 48%",
      phone: "50% 55%",
      alt: "Tall light oak cabinets on both sides of a stacked washer and dryer, with a cabinet over the machines up to the ceiling",
    },
  },
  {
    room: "media",
    title: "Bars & media walls",
    line: "Consoles, shelves and wine storage",
    build: { style: "slab", finish: "walnut" },
    photo: {
      src: "/images/rooms/bar-wall.jpg",
      w: 2000,
      h: 1500,
      focus: "30% 62%",
      phone: "22% 60%",
      alt: "A black oak bar wall: a wine rack tower, base cabinets around a wine fridge and floating shelves on fluted black panels",
    },
  },
];
