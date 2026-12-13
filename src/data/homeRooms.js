// The homepage's rooms (Home/Rooms): what Noaheye builds, each with one of
// Tigran's own photos. The kitchen, closet and vanity are jobs on the
// Projects page. The laundry room and the bar wall are from the photos he
// sent through Dropbox (IMG_7656, IMG_1016): sRGB, 2000px, no location data
// (the scratchpad's home/convert.cjs). Home offices and media walls wait for
// a photo of his that shows only the work (the desk photos show the client's
// family pictures). `room`: the Start dialog's room it opens with (and the
// Projects page's filter). `text` and `includes`: our words, to check with
// him. The titles
// are what people search for ("kitchen cabinets los angeles", "custom
// closets los angeles"…). `focus`: where the photo is cropped round, on a
// computer and on a phone.
// `lines` (12-13): the cabinets in the photo as a shop drawing, each edge a
// segment [x1, y1, x2, y2] in the photo's own pixels (Home/Rooms draws them
// from left to right, like a plotter's pen). Traced on the photos: each
// edge placed by eye, then snapped to the photo's edge or reveal at full size
// and joined where it meets another (the scratchpad's r7/trace/snap.cjs). If
// a photo changes, its lines must be traced again.
export const HOME_ROOMS = [
  {
    room: "kitchen",
    title: "Kitchen cabinets",
    line: "Cabinets, islands and pantries",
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
    lines: [
      [740, 555, 1204, 433], [1204, 424, 1279, 390], [744, 782, 1208, 807], [744, 554, 744, 782], [843, 528, 843, 788], [926, 506, 936, 793],
      [1046, 474, 1032, 798], [1204, 424, 1208, 807], [1279, 390, 1276, 802], [19, 997, 363, 955], [19, 997, 18, 1287], [247, 969, 246, 1225],
      [361, 955, 366, 1193], [18, 1287, 366, 1192], [362, 1001, 649, 961], [364, 1077, 649, 1022], [366, 1193, 649, 1117], [649, 920, 649, 1137],
      [649, 920, 736, 909], [649, 1137, 731, 1087], [735, 909, 735, 1090], [736, 909, 1340, 1102], [1340, 1102, 1993, 1309], [777, 1023, 1106, 1186],
      [735, 1090, 1106, 1345], [777, 923, 777, 1119], [1106, 1027, 1106, 1345], [1340, 1102, 1344, 1500], [1633, 1195, 1632, 1500], [901, 962, 901, 1204],
      [352, 460, 354, 684], [658, 515, 659, 699], [352, 460, 658, 515], [354, 684, 659, 699], [1365, 575, 1377, 900], [1365, 575, 2000, 474],
      [1377, 900, 1999, 982],
    ],
  },
  {
    room: "closet",
    title: "Closets & wardrobes",
    line: "Walk-ins, reach-ins and wardrobe walls",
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
    lines: [
      [85, 61, 1503, 399], [85, 61, 177, 1976], [89, 149, 614, 262], [614, 254, 616, 1812], [193, 1950, 616, 1812], [614, 254, 892, 315],
      [892, 315, 875, 1727], [616, 1812, 875, 1727], [892, 315, 1131, 366], [1131, 366, 1095, 1658], [875, 1727, 1095, 1658], [1125, 566, 1471, 608],
      [1095, 1678, 1471, 1562], [163, 436, 580, 465], [172, 685, 581, 677], [180, 905, 580, 898], [190, 1112, 580, 1104], [644, 517, 889, 548],
      [921, 537, 1094, 577], [1130, 1103, 1401, 1105], [203, 1267, 584, 1256], [208, 1432, 582, 1380], [212, 1588, 585, 1520], [216, 1735, 590, 1674],
    ],
  },
  {
    room: "vanity",
    title: "Bathroom vanities",
    line: "Floating or standing, with storage",
    text: "Floating or standing vanities, single or double, with the storage your bathroom has room for.",
    includes: ["Double vanities", "Linen towers", "Makeup desks"],
    photo: {
      src: "/images/projects/oak-vanity/1.jpg",
      w: 1500,
      h: 2000,
      focus: "50% 64%",
      phone: "50% 60%",
      alt: "An L-shaped oak Shaker double vanity with white tops, arched mirrors and a tall oak linen cabinet in the corner",
    },
    lines: [
      [107, 1251, 895, 1073], [135, 1727, 898, 1370], [107, 1251, 135, 1727], [896, 1071, 1384, 1075], [898, 1370, 1384, 1375], [1384, 1075, 1384, 1375],
      [140, 1266, 454, 1192], [454, 1192, 454, 1297], [147, 1390, 454, 1297], [140, 1266, 147, 1390], [149, 1419, 456, 1322], [456, 1322, 457, 1427],
      [155, 1539, 457, 1427], [149, 1419, 155, 1539], [157, 1568, 457, 1451], [457, 1451, 459, 1553], [163, 1685, 459, 1553], [157, 1568, 163, 1685],
      [478, 1186, 765, 1118], [480, 1516, 763, 1415], [478, 1186, 480, 1516], [628, 1151, 627, 1464], [765, 1118, 872, 1093], [872, 1093, 867, 1364],
      [763, 1412, 867, 1364], [765, 1118, 763, 1412], [1196, 1073, 1185, 1356], [894, 1351, 1185, 1356], [898, 1072, 894, 1351], [1045, 1072, 1038, 1354],
      [1215, 1089, 1374, 1089], [1374, 1089, 1369, 1168], [1212, 1167, 1369, 1168], [1215, 1089, 1212, 1167], [1210, 1185, 1368, 1187], [1368, 1187, 1360, 1280],
      [1206, 1280, 1360, 1280], [1210, 1185, 1206, 1280], [1360, 1280, 1355, 1357], [1203, 1355, 1355, 1357], [1206, 1280, 1203, 1355], [729, 490, 738, 1032],
      [911, 500, 896, 1022], [729, 482, 911, 500], [738, 1032, 896, 1022], [778, 487, 773, 1030],
    ],
  },
  {
    room: "laundry",
    title: "Laundry rooms",
    line: "Storage over and around the machines",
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
    lines: [
      [404, 529, 471, 1503], [404, 529, 542, 498], [432, 937, 575, 937], [471, 1503, 605, 1542], [538, 423, 1001, 299], [541, 471, 1003, 358],
      [564, 731, 998, 683], [538, 423, 554, 732], [564, 731, 612, 1678], [1001, 299, 1016, 681], [998, 683, 969, 1812], [1019, 400, 1391, 316],
      [1019, 400, 992, 1649], [1391, 316, 1277, 1736], [1007, 936, 1341, 937], [1018, 456, 1365, 386], [992, 1649, 1277, 1736],
    ],
  },
  {
    room: "media",
    title: "Bars & media walls",
    line: "Consoles, shelves and wine storage",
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
    lines: [
      [330, 287, 312, 1500], [0, 251, 330, 287], [4, 678, 324, 687], [4, 969, 320, 961], [0, 1232, 316, 1227], [327, 450, 1260, 519],
      [327, 477, 1256, 544], [344, 679, 1256, 705], [344, 707, 1256, 729], [1436, 564, 1790, 584], [1790, 584, 2000, 560], [1436, 786, 1789, 788],
      [1789, 788, 2000, 790], [1436, 980, 1788, 970], [1788, 970, 2000, 984], [1791, 491, 1786, 1480], [328, 362, 1791, 491], [340, 1048, 1305, 1056],
      [332, 1111, 1305, 1049], [330, 1256, 1305, 1159], [710, 1087, 707, 1218], [1033, 1067, 1033, 1186], [850, 1204, 846, 1500], [1092, 1180, 1088, 1500],
      [332, 1111, 330, 1256], [337, 1290, 576, 1266], [576, 1266, 572, 1500], [1305, 1056, 1305, 1500],
    ],
  },
];
