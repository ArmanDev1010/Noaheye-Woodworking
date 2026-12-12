// The homepage's rooms (Home/Rooms): what Noaheye builds, each with one of
// Tigran's own photos. The kitchen, closet and vanity are jobs on the
// Projects page. The laundry room and the bar wall are from the photos he
// sent through Dropbox (IMG_7656, IMG_1016): sRGB, 2000px, no location data
// (the scratchpad's home/convert.cjs). Home offices and media walls wait for
// a photo of his that shows only the work (the desk photos show the client's
// family pictures). `room`: the Start dialog's room it opens with (and the
// Projects page's filter); `text` and `includes`: our words, to check with
// him. The titles are what people search for ("kitchen cabinets los
// angeles", "custom closets los angeles"…). `focus`: where the photo is
// cropped round, on a computer and on a phone.
export const HOME_ROOMS = [
  {
    room: "kitchen",
    title: "Kitchen cabinets",
    text: "Base, wall and tall cabinets drawn around your appliances and built to your walls, in slab, Shaker or handleless doors.",
    includes: ["Islands and peninsulas", "Pantries and appliance walls", "Wall cabinets up to the ceiling"],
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
    text: "Walk-ins, reach-ins and wardrobe walls, fitted to what you hang, fold and keep.",
    includes: ["Glass doors with lighting", "Drawers and shoe shelves", "Islands for walk-in closets"],
    photo: {
      src: "/images/projects/lit-glass-closet/1.jpg",
      w: 1500,
      h: 2000,
      focus: "50% 42%",
      phone: "50% 40%",
      alt: "A wall of tall glass-door wardrobes with bronze frames, lit inside by LED strips, showing hanging clothes, shelves and drawers in oak",
    },
  },
  {
    room: "vanity",
    title: "Bathroom vanities",
    text: "Floating or standing vanities, single or double, with the storage your bathroom has room for.",
    includes: ["Double vanities", "Linen towers", "Makeup desks"],
    photo: {
      src: "/images/projects/oak-vanity/1.jpg",
      w: 1500,
      h: 2000,
      focus: "50% 66%",
      phone: "50% 62%",
      alt: "An L-shaped oak Shaker double vanity with white tops, arched mirrors and a tall oak linen cabinet in the corner",
    },
  },
  {
    room: "laundry",
    title: "Laundry rooms",
    text: "Cabinets over and around the machines, up to the ceiling, so every shelf gets used.",
    includes: ["Cabinets over the washer and dryer", "Tall broom and supply cabinets", "Folding counters"],
    photo: {
      src: "/images/rooms/laundry.jpg",
      w: 1500,
      h: 2000,
      focus: "50% 46%",
      phone: "50% 52%",
      alt: "Tall light oak cabinets on both sides of a stacked washer and dryer, with a cabinet over the machines up to the ceiling",
    },
  },
  {
    room: "media",
    title: "Bars & media walls",
    text: "TV walls, consoles and home bars, with the shelves and wine storage built in.",
    includes: ["Wine racks", "Floating shelves", "Fluted and slatted panels"],
    photo: {
      src: "/images/rooms/bar-wall.jpg",
      w: 2000,
      h: 1500,
      focus: "30% 58%",
      phone: "22% 60%",
      alt: "A black oak bar wall: a wine rack tower, base cabinets around a wine fridge and floating shelves on fluted black panels",
    },
  },
];
