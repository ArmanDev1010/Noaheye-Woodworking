// The 3D planner as the homepage shows it (Home/PlannerShowcase): a kitchen
// drawn in it (12-11: an L with the window over the sink, the range under
// its hood, an island; handleless, plywood boxes and painted fronts),
// screenshots of it in 3D on a desktop (1440 x 900 at 1.5x) and a phone
// (390 x 844 at 2x), taken on the dev server (the scratchpad's
// home/plshot.cjs). Their estimate was hidden when taken: the homepage puts
// the live one in its place, worked out from `input` (the planner's own
// priceInput for this kitchen) with the prices saved at /admin/prices, so it
// is always what the planner would show. `at`: the estimate's box, in the
// screenshot's own pixels (CSS px of the window it was taken in).
export const PLANNER_SHOT = {
  desktop: {
    src: "/images/home/planner-desktop.jpg",
    width: 2160,
    height: 1350,
    view: { w: 1440, h: 900 },
    // the bar's estimate button: its right edge, top and height
    at: { right: 1030, top: 9.5, height: 44 },
    alt: "The 3D planner on a computer: an L-shaped kitchen with an island drawn in 3D, the room's settings and the cabinets to add beside it, the estimate in the bar",
  },
  phone: {
    src: "/images/home/planner-phone.jpg",
    width: 780,
    height: 1688,
    view: { w: 390, h: 844 },
    // the strip's estimate, under the bar: its left edge, top and height
    at: { left: 16, top: 66.25, height: 22.5 },
    alt: "The same kitchen in the 3D planner on a phone",
  },
  input: {
    box: "plywood",
    doors: "painted",
    style: "gola",
    items: [
      {"type":"tall","kind":"tall","W":24,"H":90,"D":24.875,"legs":4,"shape":null,"pan":null,"gola":0,"doors":2,"rows":[{"k":"door","h":42.94},{"k":"door","h":42.94}]},
      {"type":"base3","kind":"base","W":18,"H":34.5,"D":24.875,"legs":4,"shape":null,"pan":null,"gola":0,"doors":1,"rows":[{"k":"drawer","h":6},{"k":"drawer","h":12.13},{"k":"drawer","h":12.13}]},
      {"type":"sink","kind":"base","W":36,"H":34.5,"D":24.875,"legs":4,"shape":null,"pan":null,"gola":0,"doors":2,"rows":[{"k":"door","h":30.5}]},
      {"type":"door","kind":"base","W":30,"H":34.5,"D":24.875,"legs":4,"shape":null,"pan":null,"gola":0,"doors":2,"rows":[{"k":"door","h":30.5}]},
      {"type":"base4","kind":"base","W":24,"H":34.5,"D":24.875,"legs":4,"shape":null,"pan":null,"gola":0,"doors":2,"rows":[{"k":"drawer","h":6},{"k":"drawer","h":8.04},{"k":"drawer","h":8.04},{"k":"drawer","h":8.04}]},
      {"type":"wall","kind":"wall","W":24,"H":36,"D":12.875,"legs":0,"shape":null,"pan":null,"gola":0,"doors":2,"rows":[{"k":"door","h":36}]},
      {"type":"wall","kind":"wall","W":30,"H":36,"D":12.875,"legs":0,"shape":null,"pan":null,"gola":0,"doors":2,"rows":[{"k":"door","h":36}]},
      {"type":"wall","kind":"wall","W":24,"H":36,"D":12.875,"legs":0,"shape":null,"pan":null,"gola":0,"doors":2,"rows":[{"k":"door","h":36}]},
      {"type":"base4","kind":"base","W":18,"H":34.5,"D":24.875,"legs":4,"shape":null,"pan":null,"gola":0,"doors":1,"rows":[{"k":"drawer","h":6},{"k":"drawer","h":8.04},{"k":"drawer","h":8.04},{"k":"drawer","h":8.04}]},
      {"type":"base3","kind":"base","W":18,"H":34.5,"D":24.875,"legs":4,"shape":null,"pan":null,"gola":0,"doors":1,"rows":[{"k":"drawer","h":6},{"k":"drawer","h":12.13},{"k":"drawer","h":12.13}]},
      {"type":"door","kind":"base","W":24,"H":34.5,"D":24.875,"legs":4,"shape":null,"pan":null,"gola":0,"doors":2,"rows":[{"k":"door","h":30.5}]},
      {"type":"wall","kind":"wall","W":30,"H":36,"D":12.875,"legs":0,"shape":null,"pan":null,"gola":0,"doors":2,"rows":[{"k":"door","h":36}]},
      {"type":"wall","kind":"wall","W":24,"H":36,"D":12.875,"legs":0,"shape":null,"pan":null,"gola":0,"doors":2,"rows":[{"k":"door","h":36}]},
      {"type":"wall","kind":"wall","W":18,"H":36,"D":12.875,"legs":0,"shape":null,"pan":null,"gola":0,"doors":1,"rows":[{"k":"door","h":36}]},
      {"type":"base4","kind":"base","W":24,"H":34.5,"D":24.875,"legs":4,"shape":null,"pan":null,"gola":0,"doors":2,"rows":[{"k":"drawer","h":6},{"k":"drawer","h":8.04},{"k":"drawer","h":8.04},{"k":"drawer","h":8.04}]},
      {"type":"door","kind":"base","W":36,"H":34.5,"D":24.875,"legs":4,"shape":null,"pan":null,"gola":0,"doors":2,"rows":[{"k":"door","h":30.5}]},
      {"type":"base3","kind":"base","W":36,"H":34.5,"D":24.875,"legs":4,"shape":null,"pan":null,"gola":0,"doors":2,"rows":[{"k":"drawer","h":6},{"k":"drawer","h":12.13},{"k":"drawer","h":12.13}]},
    ],
  },
};
