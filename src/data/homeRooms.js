// The homepage's rooms (Home/Rooms): what Noaheye builds, each with one of
// Tigran's own photos. The kitchen, closet and vanity are jobs on the
// Projects page. The laundry room and the bar wall are from the photos he
// sent through Dropbox (IMG_7656, IMG_1016): sRGB, 2000px, no location data
// (the scratchpad's home/convert.cjs). The home office (12-20) is his oak
// desk in Burbank (IMG_2057), with the clients' framed photos and letter on
// it blurred (the scratchpad's gal/conv.mjs). `room`: the Start dialog's room it opens with. The titles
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
    photo: {
      src: "/images/projects/light-oak-kitchen/1.jpg",
      w: 2000,
      h: 1500,
      focus: "50% 62%",
      phone: "38% 60%",
      alt: "A light oak handleless kitchen with lit glass-door wall cabinets, a stone hood over a range and a large picture window over the sink",
    },
    lines: [
      [744, 555, 1211, 384], [1211, 384, 1278, 413], [744, 782, 1210, 806], [744, 555, 744, 782], [843, 535, 843, 787], [929, 506, 930, 792],
      [1043, 467, 1043, 797], [1211, 384, 1210, 806], [1278, 413, 1276, 802], [19, 997, 363, 955], [19, 997, 18, 1287], [247, 969, 246, 1225],
      [361, 955, 366, 1193], [18, 1287, 366, 1192], [362, 1001, 649, 961], [364, 1077, 649, 1022], [366, 1193, 649, 1117], [649, 920, 650, 1117],
      [649, 920, 736, 909], [650, 1117, 735, 1088], [735, 909, 735, 1090], [736, 909, 1340, 1102], [1340, 1102, 1993, 1309], [777, 1023, 1106, 1186],
      [735, 1090, 1106, 1345], [777, 923, 777, 1119], [1106, 1027, 1106, 1345], [1340, 1102, 1344, 1500], [1633, 1195, 1632, 1500], [901, 962, 901, 1204],
      [352, 460, 354, 684], [658, 515, 659, 699], [352, 460, 658, 515], [354, 684, 659, 699], [1377, 573, 1376, 899], [1377, 573, 2000, 474],
      [1376, 899, 1999, 982], [745, 569, 1210, 410], [1210, 806, 1276, 802],
    ],
  },
  {
    room: "closet",
    title: "Closets & wardrobes",
    line: "Walk-ins, reach-ins and wardrobe walls",
    photo: {
      src: "/images/projects/lit-glass-closet/1.jpg",
      w: 1500,
      h: 2000,
      focus: "50% 42%",
      phone: "50% 40%",
      alt: "A wall of tall glass-door wardrobes with bronze frames, lit inside by LED strips, showing hanging clothes, shelves and drawers in oak",
    },
    lines: [
      [85, 61, 1503, 399], [85, 61, 177, 1976], [104, 148, 613, 260], [611, 254, 619, 1812], [188, 1955, 616, 1812], [614, 254, 892, 315],
      [900, 316, 870, 1727], [616, 1812, 875, 1727], [892, 315, 1131, 366], [1135, 366, 1085, 1660], [870, 1727, 1085, 1661], [1125, 561, 1471, 613],
      [1095, 1679, 1471, 1557], [163, 434, 580, 477], [172, 683, 581, 689], [180, 902, 580, 899], [190, 1123, 580, 1110], [644, 517, 889, 548],
      [921, 552, 1094, 573], [1130, 1118, 1401, 1100], [203, 1269, 584, 1234], [208, 1431, 582, 1373], [212, 1588, 585, 1509], [216, 1744, 590, 1650],
      [104, 148, 188, 1955],
    ],
  },
  {
    room: "vanity",
    title: "Bathroom vanities",
    line: "Floating or standing, with storage",
    photo: {
      src: "/images/projects/oak-vanity/1.jpg",
      w: 1500,
      h: 2000,
      focus: "50% 64%",
      phone: "50% 60%",
      alt: "An L-shaped oak Shaker double vanity with white tops, arched mirrors and a tall oak linen cabinet in the corner",
    },
    lines: [
      [107, 1251, 895, 1073], [135, 1727, 898, 1370], [107, 1251, 135, 1727], [896, 1071, 1393, 1075], [898, 1370, 1373, 1374], [1393, 1075, 1373, 1373],
      [140, 1266, 454, 1192], [454, 1192, 455, 1297], [147, 1390, 454, 1297], [140, 1266, 147, 1390], [149, 1419, 456, 1322], [456, 1322, 457, 1427],
      [155, 1539, 457, 1427], [149, 1419, 155, 1539], [157, 1568, 457, 1451], [458, 1451, 459, 1553], [163, 1685, 459, 1553], [157, 1568, 163, 1685],
      [478, 1186, 872, 1093], [480, 1541, 867, 1366], [478, 1186, 480, 1541], [628, 1151, 627, 1475], [872, 1093, 867, 1366], [765, 1118, 763, 1413],
      [1194, 1087, 1184, 1356], [894, 1351, 1184, 1356], [898, 1072, 894, 1351], [1045, 1087, 1038, 1354], [1215, 1089, 1374, 1090], [1374, 1090, 1369, 1168],
      [1211, 1168, 1369, 1168], [1215, 1089, 1211, 1168], [1211, 1186, 1367, 1187], [1367, 1187, 1362, 1263], [1207, 1263, 1362, 1263], [1211, 1186, 1207, 1263],
      [1361, 1281, 1356, 1357], [1203, 1356, 1356, 1357], [1206, 1281, 1203, 1356], [734, 498, 738, 1024], [911, 500, 896, 1022], [760, 486, 911, 500],
      [756, 1030, 896, 1022], [777, 506, 771, 1013], [1206, 1281, 1361, 1281], [898, 1087, 1194, 1088], [734, 498, 760, 486], [760, 486, 756, 1030],
      [738, 1024, 756, 1030], [777, 506, 896, 518], [896, 518, 884, 1008], [771, 1013, 884, 1008],
    ],
  },
  {
    room: "laundry",
    title: "Laundry rooms",
    line: "Storage over and around the machines",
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
      [564, 731, 998, 683], [538, 423, 554, 732], [564, 731, 612, 1678], [1002, 300, 998, 683], [998, 683, 969, 1812], [1019, 400, 1391, 316],
      [1019, 400, 992, 1649], [1391, 316, 1277, 1736], [1007, 936, 1341, 937], [1018, 456, 1365, 386], [992, 1649, 1277, 1736], [406, 571, 543, 545],
    ],
  },
  {
    room: "media",
    title: "Bars & media walls",
    line: "Consoles, shelves and wine storage",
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
      [1789, 788, 2000, 790], [1436, 980, 1788, 970], [1788, 970, 2000, 984], [1791, 491, 1786, 1480], [328, 362, 1791, 491], [335, 1045, 1155, 1010],
      [332, 1111, 1305, 1049], [330, 1256, 1305, 1159], [710, 1087, 707, 1218], [1033, 1067, 1033, 1186], [850, 1204, 846, 1500], [1092, 1180, 1088, 1500],
      [332, 1111, 330, 1256], [337, 1279, 576, 1256], [576, 1266, 572, 1500], [1305, 1056, 1305, 1500], [1155, 1010, 1306, 1050],
    ],
  },
  {
    room: "office",
    title: "Home offices",
    line: "Desks, drawers and bookshelves",
    photo: {
      src: "/images/rooms/office.jpg",
      w: 1500,
      h: 2000,
      focus: "50% 74%",
      phone: "50% 66%",
      alt: "A light oak desk with four drawers in each pedestal, a wide drawer over the knee space and brass knobs",
    },
    lines: [
      [5, 1152, 1500, 1210], [135, 1050, 1355, 1083], [5, 1151, 135, 1048], [1355, 1083, 1500, 1211], [5, 1172, 32, 1825], [452, 1305, 450, 1840],
      [1488, 1232, 1415, 1875], [30, 1182, 433, 1190], [435, 1190, 435, 1290], [32, 1283, 433, 1290], [27, 1182, 31, 1287], [35, 1300, 432, 1309],
      [435, 1305, 434, 1440], [38, 1432, 432, 1439], [32, 1300, 37, 1438], [40, 1451, 432, 1459], [432, 1458, 432, 1597], [42, 1589, 432, 1598],
      [37, 1453, 43, 1596], [45, 1607, 432, 1615], [432, 1612, 432, 1820], [50, 1813, 432, 1824], [43, 1605, 52, 1815], [438, 1191, 1065, 1213],
      [1069, 1205, 1062, 1305], [438, 1291, 1065, 1313], [435, 1192, 435, 1293], [1068, 1212, 1482, 1232], [1476, 1232, 1465, 1330], [1068, 1311, 1475, 1331],
      [1068, 1214, 1061, 1317], [1061, 1333, 1466, 1354], [1460, 1350, 1447, 1485], [1056, 1477, 1457, 1495], [1059, 1335, 1049, 1478], [1045, 1481, 1440, 1502],
      [1441, 1500, 1425, 1638], [1042, 1621, 1432, 1639], [1048, 1488, 1038, 1628], [1028, 1637, 1422, 1655], [1425, 1652, 1402, 1855], [1025, 1847, 1412, 1858],
      [1038, 1640, 1022, 1848],
    ],
  },
];
