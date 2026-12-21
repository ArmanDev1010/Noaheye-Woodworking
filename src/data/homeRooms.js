// The homepage's rooms (Home/Rooms; also the town pages' and each room
// page's other rooms): what Noaheye builds, each with one of Tigran's own
// photos. The kitchen and vanity are jobs on the Projects page. Since 12-21
// the closet, the laundry room and the built-ins are the photos the user
// picked for their room pages (public/images/rooms, 2000px copies of the
// heroes' 3200px: sRGB, no location data). The home office (12-20) is his oak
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
    // since 12-21 his white walk-in in North Hollywood (IMG_9968), the person taking it, reflected in the gloss drawer, blurred, as its room page's hero
    photo: {
      src: "/images/rooms/closet-walk-in.jpg",
      w: 2000,
      h: 1500,
      focus: "50% 55%",
      phone: "50% 55%",
      alt: "A white walk-in closet with open shelves on both sides, long and double hanging across the back and a stack of drawers in the middle",
    },
    lines: [
      [638, 421, 661, 1127], [868, 421, 876, 1127], [1080, 421, 1074, 1127], [1293, 421, 1274, 1127], [649, 416, 1281, 428], [654, 515, 1276, 523],
      [654, 843, 872, 842], [1079, 841, 1276, 839], [882, 836, 1069, 834], [882, 906, 1069, 903], [882, 973, 1069, 970], [882, 1039, 1069, 1036],
      [654, 1125, 1276, 1112], [394, 296, 449, 1329], [505, 372, 541, 1187], [398, 444, 505, 482], [409, 572, 509, 596], [416, 730, 513, 720],
      [427, 892, 518, 860], [424, 1012, 519, 962], [443, 1178, 521, 1099], [505, 370, 567, 414], [505, 503, 637, 530], [1534, 301, 1488, 1300],
      [1419, 393, 1386, 1167], [1417, 498, 1527, 452], [1418, 609, 1524, 591], [1413, 727, 1514, 725], [1407, 853, 1506, 892], [1399, 1026, 1491, 1097],
      [1415, 393, 1530, 318], [1333, 536, 1416, 507], [395, 290, 506, 369], [1403, 927, 1502, 978], [1397, 1099, 1483, 1181],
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
    // since 12-21 his stacked laundry in Arcadia (IMG_0343), the person taking it, reflected in the dryer's glass, blurred, as its room page's hero
    photo: {
      src: "/images/rooms/laundry-stacked.jpg",
      w: 2000,
      h: 1500,
      focus: "42% 50%",
      phone: "42% 50%",
      alt: "Two stacked washer and dryer pairs under oak cabinets, with tall oak cabinets beside them up to the ceiling",
    },
    lines: [
      [85, 46, 1395, 300], [119, 272, 1010, 389], [613, 152, 615, 335], [608, 338, 625, 1344], [206, 884, 602, 872], [206, 914, 602, 898],
      [650, 870, 960, 860], [650, 896, 960, 884], [1015, 229, 965, 1256], [1214, 265, 1133, 1235], [1394, 295, 1290, 1218], [965, 1259, 1290, 1208],
      [1720, 141, 1505, 1437], [1397, 298, 1713, 136], [1718, 96, 1982, 179], [1984, 182, 1724, 1431], [79, 49, 105, 274], [1295, 1216, 1500, 1443],
      [1503, 1497, 1724, 1431],
    ],
  },
  {
    room: "media",
    title: "Bars & media walls",
    line: "Consoles, shelves and wine storage",
    // since 12-21 his walnut bar wall in Burbank (IMG_9183), its perspective set upright, the TV and the family photos blurred, as its room page's hero
    photo: {
      src: "/images/rooms/bar-bookcase.jpg",
      w: 2000,
      h: 1413,
      focus: "50% 45%",
      phone: "50% 45%",
      alt: "A walnut bar wall and bookcase up into a gabled ceiling: shelves for bottles and books, a framed TV and doors along the base",
    },
    lines: [
      [352, 264, 1869, 264], [348, 165, 1054, 45], [1115, 24, 1865, 171], [1055, 40, 1053, 262], [1115, 40, 1114, 262], [363, 167, 363, 1069],
      [601, 456, 598, 1060], [857, 79, 855, 1060], [1376, 75, 1378, 1060], [1626, 470, 1626, 862], [1870, 171, 1868, 1060], [352, 470, 1869, 470],
      [352, 587, 854, 585], [352, 736, 854, 736], [352, 863, 854, 863], [854, 639, 1366, 638], [1366, 587, 1869, 587], [1366, 734, 1869, 737],
      [1366, 862, 1869, 863], [890, 735, 1331, 735], [890, 984, 1331, 984], [903, 722, 903, 981], [1334, 722, 1333, 981], [256, 1072, 1925, 1072],
      [686, 1088, 686, 1350], [831, 1088, 830, 1350], [971, 1088, 971, 1350], [1107, 1088, 1107, 1350], [1247, 1088, 1247, 1350], [1390, 1088, 1390, 1350],
      [1530, 1088, 1530, 1350], [1738, 1088, 1741, 1350], [688, 1357, 1738, 1354], [473, 1088, 473, 1272], [254, 1088, 254, 1272],
    ],
  },
];

// The home office (12-20): its page keeps this photo and these lines for its
// hero, but it has no card since 12-21 (the user: "Lets remove Home office
// service card from everywhere. I dont like the image and that card we see
// often"), so it is not in HOME_ROOMS.
const OFFICE = {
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
};

// a room's card data, the office's too (a room page's hero takes its crops
// and lines: data/servicePages.js)
export const roomCard = (room) => [...HOME_ROOMS, OFFICE].find((r) => r.room === room);
