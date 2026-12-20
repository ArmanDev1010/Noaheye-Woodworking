// The live planners' rooms (Home/PlannerLive), each opened in the real
// planner: the homepage's and the kitchen page's kitchen (12-12: the one in
// the planner's screenshots, an L with the window over the sink, the range
// under its hood, an island; handleless), and since 12-20 one for each room
// page (the user: "this also allows us to have a 3d planner section in the
// service pages"): a walk-in closet with a dresser island, a bathroom with a
// double vanity and two linen towers, a laundry room with the washer and
// dryer side by side, a TV wall with a bar beside it, and a desk wall
// with drawers each side of the knee space and bookshelves at its ends
// (12-20, with the home office page). Each has its cabinets
// in the order they're built as it comes into view (along wall A, wall B,
// the island, then what hangs) and each one's part of the planner's
// priceInput (null: an appliance, a mirror or a basin, which aren't
// priced), so the page's server works out the estimate after each cabinet,
// and for each door style and material, with the prices saved at
// /admin/prices. `doors`: the doors it opens in, if offered (else the
// default). Written by the scratchpad's lay/mkrooms.cjs (the kitchen by
// pl2/mkdemo.cjs) from the planner itself: nothing overlaps.
export const PLANNER_DEMOS = {
  "kitchen": {
    "doors": null,
    "room": {
      "name": "Kitchen",
      "rtype": "kitchen",
      "ceiling": 96,
      "closed": true,
      "style": "gola",
      "points": [
        {
          "x": 0,
          "y": 0
        },
        {
          "x": 192,
          "y": 0
        },
        {
          "x": 192,
          "y": 162
        },
        {
          "x": 0,
          "y": 162
        }
      ],
      "islands": [
        {
          "id": "isl1",
          "slot": 0,
          "cx": 92,
          "cy": 100,
          "ang": 0,
          "L": 96
        }
      ],
      "cabs": [
        {
          "id": "tall-0-0",
          "type": "tall",
          "W": 24,
          "H": 90,
          "D": 24.875,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "door",
              "h": null
            },
            {
              "k": "door",
              "h": null
            }
          ],
          "wall": 0,
          "x": 0
        },
        {
          "id": "fridge-0-24",
          "type": "fridge",
          "W": 36,
          "H": 70,
          "D": 30,
          "legs": 0,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "door",
              "h": null
            }
          ],
          "wall": 0,
          "x": 24
        },
        {
          "id": "base3-0-60",
          "type": "base3",
          "W": 18,
          "H": 34.5,
          "D": 24.875,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "drawer",
              "h": 6
            },
            {
              "k": "drawer",
              "h": null
            },
            {
              "k": "drawer",
              "h": null
            }
          ],
          "wall": 0,
          "x": 60
        },
        {
          "id": "sink-0-78",
          "type": "sink",
          "W": 36,
          "H": 34.5,
          "D": 24.875,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "door",
              "h": null
            }
          ],
          "wall": 0,
          "x": 78
        },
        {
          "id": "dw-0-114",
          "type": "dw",
          "W": 24,
          "H": 34.5,
          "D": 24.875,
          "legs": 0,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "door",
              "h": null
            }
          ],
          "wall": 0,
          "x": 114
        },
        {
          "id": "door-0-138",
          "type": "door",
          "W": 30,
          "H": 34.5,
          "D": 24.875,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "door",
              "h": null
            }
          ],
          "wall": 0,
          "x": 138
        },
        {
          "id": "base4-0-168",
          "type": "base4",
          "W": 24,
          "H": 34.5,
          "D": 24.875,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "drawer",
              "h": 6
            },
            {
              "k": "drawer",
              "h": null
            },
            {
              "k": "drawer",
              "h": null
            },
            {
              "k": "drawer",
              "h": null
            }
          ],
          "wall": 0,
          "x": 168
        },
        {
          "id": "base4-1-25",
          "type": "base4",
          "W": 18,
          "H": 34.5,
          "D": 24.875,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "drawer",
              "h": 6
            },
            {
              "k": "drawer",
              "h": null
            },
            {
              "k": "drawer",
              "h": null
            },
            {
              "k": "drawer",
              "h": null
            }
          ],
          "wall": 1,
          "x": 25
        },
        {
          "id": "range-1-43",
          "type": "range",
          "W": 30,
          "H": 36,
          "D": 26,
          "legs": 0,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "door",
              "h": null
            }
          ],
          "wall": 1,
          "x": 43
        },
        {
          "id": "base3-1-73",
          "type": "base3",
          "W": 18,
          "H": 34.5,
          "D": 24.875,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "drawer",
              "h": 6
            },
            {
              "k": "drawer",
              "h": null
            },
            {
              "k": "drawer",
              "h": null
            }
          ],
          "wall": 1,
          "x": 73
        },
        {
          "id": "door-1-91",
          "type": "door",
          "W": 24,
          "H": 34.5,
          "D": 24.875,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "door",
              "h": null
            }
          ],
          "wall": 1,
          "x": 91
        },
        {
          "id": "base4-1000-0",
          "type": "base4",
          "W": 24,
          "H": 34.5,
          "D": 24.875,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "drawer",
              "h": 6
            },
            {
              "k": "drawer",
              "h": null
            },
            {
              "k": "drawer",
              "h": null
            },
            {
              "k": "drawer",
              "h": null
            }
          ],
          "wall": 1000,
          "x": 0
        },
        {
          "id": "door-1000-24",
          "type": "door",
          "W": 36,
          "H": 34.5,
          "D": 24.875,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "door",
              "h": null
            }
          ],
          "wall": 1000,
          "x": 24
        },
        {
          "id": "base3-1000-60",
          "type": "base3",
          "W": 36,
          "H": 34.5,
          "D": 24.875,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "drawer",
              "h": 6
            },
            {
              "k": "drawer",
              "h": null
            },
            {
              "k": "drawer",
              "h": null
            }
          ],
          "wall": 1000,
          "x": 60
        },
        {
          "id": "wall-0-114",
          "type": "wall",
          "W": 24,
          "H": 36,
          "D": 12.875,
          "legs": 0,
          "elev": 57,
          "hinge": "L",
          "rows": [
            {
              "k": "door",
              "h": null
            }
          ],
          "wall": 0,
          "x": 114
        },
        {
          "id": "wall-0-138",
          "type": "wall",
          "W": 30,
          "H": 36,
          "D": 12.875,
          "legs": 0,
          "elev": 57,
          "hinge": "L",
          "rows": [
            {
              "k": "door",
              "h": null
            }
          ],
          "wall": 0,
          "x": 138
        },
        {
          "id": "wall-0-168",
          "type": "wall",
          "W": 24,
          "H": 36,
          "D": 12.875,
          "legs": 0,
          "elev": 57,
          "hinge": "L",
          "rows": [
            {
              "k": "door",
              "h": null
            }
          ],
          "wall": 0,
          "x": 168
        },
        {
          "id": "hood-1-43",
          "type": "hood",
          "W": 30,
          "H": 18,
          "D": 20,
          "legs": 0,
          "elev": 66,
          "hinge": "L",
          "rows": [
            {
              "k": "door",
              "h": null
            }
          ],
          "wall": 1,
          "x": 43
        },
        {
          "id": "wall-1-13",
          "type": "wall",
          "W": 30,
          "H": 36,
          "D": 12.875,
          "legs": 0,
          "elev": 57,
          "hinge": "L",
          "rows": [
            {
              "k": "door",
              "h": null
            }
          ],
          "wall": 1,
          "x": 13
        },
        {
          "id": "wall-1-73",
          "type": "wall",
          "W": 24,
          "H": 36,
          "D": 12.875,
          "legs": 0,
          "elev": 57,
          "hinge": "L",
          "rows": [
            {
              "k": "door",
              "h": null
            }
          ],
          "wall": 1,
          "x": 73
        },
        {
          "id": "wall-1-97",
          "type": "wall",
          "W": 18,
          "H": 36,
          "D": 12.875,
          "legs": 0,
          "elev": 57,
          "hinge": "L",
          "rows": [
            {
              "k": "door",
              "h": null
            }
          ],
          "wall": 1,
          "x": 97
        }
      ],
      "openings": [
        {
          "id": "win",
          "kind": "window",
          "wall": 0,
          "x": 78,
          "W": 36,
          "H": 40,
          "sill": 42
        }
      ]
    },
    "items": [
      {
        "type": "tall",
        "kind": "tall",
        "W": 24,
        "H": 90,
        "D": 24.875,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "door",
            "h": 42.94
          },
          {
            "k": "door",
            "h": 42.94
          }
        ]
      },
      null,
      {
        "type": "base3",
        "kind": "base",
        "W": 18,
        "H": 34.5,
        "D": 24.875,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 1,
        "rows": [
          {
            "k": "drawer",
            "h": 6
          },
          {
            "k": "drawer",
            "h": 12.13
          },
          {
            "k": "drawer",
            "h": 12.13
          }
        ]
      },
      {
        "type": "sink",
        "kind": "base",
        "W": 36,
        "H": 34.5,
        "D": 24.875,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "door",
            "h": 30.5
          }
        ]
      },
      null,
      {
        "type": "door",
        "kind": "base",
        "W": 30,
        "H": 34.5,
        "D": 24.875,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "door",
            "h": 30.5
          }
        ]
      },
      {
        "type": "base4",
        "kind": "base",
        "W": 24,
        "H": 34.5,
        "D": 24.875,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "drawer",
            "h": 6
          },
          {
            "k": "drawer",
            "h": 8.04
          },
          {
            "k": "drawer",
            "h": 8.04
          },
          {
            "k": "drawer",
            "h": 8.04
          }
        ]
      },
      {
        "type": "base4",
        "kind": "base",
        "W": 18,
        "H": 34.5,
        "D": 24.875,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 1,
        "rows": [
          {
            "k": "drawer",
            "h": 6
          },
          {
            "k": "drawer",
            "h": 8.04
          },
          {
            "k": "drawer",
            "h": 8.04
          },
          {
            "k": "drawer",
            "h": 8.04
          }
        ]
      },
      null,
      {
        "type": "base3",
        "kind": "base",
        "W": 18,
        "H": 34.5,
        "D": 24.875,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 1,
        "rows": [
          {
            "k": "drawer",
            "h": 6
          },
          {
            "k": "drawer",
            "h": 12.13
          },
          {
            "k": "drawer",
            "h": 12.13
          }
        ]
      },
      {
        "type": "door",
        "kind": "base",
        "W": 24,
        "H": 34.5,
        "D": 24.875,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "door",
            "h": 30.5
          }
        ]
      },
      {
        "type": "base4",
        "kind": "base",
        "W": 24,
        "H": 34.5,
        "D": 24.875,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "drawer",
            "h": 6
          },
          {
            "k": "drawer",
            "h": 8.04
          },
          {
            "k": "drawer",
            "h": 8.04
          },
          {
            "k": "drawer",
            "h": 8.04
          }
        ]
      },
      {
        "type": "door",
        "kind": "base",
        "W": 36,
        "H": 34.5,
        "D": 24.875,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "door",
            "h": 30.5
          }
        ]
      },
      {
        "type": "base3",
        "kind": "base",
        "W": 36,
        "H": 34.5,
        "D": 24.875,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "drawer",
            "h": 6
          },
          {
            "k": "drawer",
            "h": 12.13
          },
          {
            "k": "drawer",
            "h": 12.13
          }
        ]
      },
      {
        "type": "wall",
        "kind": "wall",
        "W": 24,
        "H": 36,
        "D": 12.875,
        "legs": 0,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "door",
            "h": 36
          }
        ]
      },
      {
        "type": "wall",
        "kind": "wall",
        "W": 30,
        "H": 36,
        "D": 12.875,
        "legs": 0,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "door",
            "h": 36
          }
        ]
      },
      {
        "type": "wall",
        "kind": "wall",
        "W": 24,
        "H": 36,
        "D": 12.875,
        "legs": 0,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "door",
            "h": 36
          }
        ]
      },
      null,
      {
        "type": "wall",
        "kind": "wall",
        "W": 30,
        "H": 36,
        "D": 12.875,
        "legs": 0,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "door",
            "h": 36
          }
        ]
      },
      {
        "type": "wall",
        "kind": "wall",
        "W": 24,
        "H": 36,
        "D": 12.875,
        "legs": 0,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "door",
            "h": 36
          }
        ]
      },
      {
        "type": "wall",
        "kind": "wall",
        "W": 18,
        "H": 36,
        "D": 12.875,
        "legs": 0,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 1,
        "rows": [
          {
            "k": "door",
            "h": 36
          }
        ]
      }
    ]
  },
  "closet": {
    "doors": "oak",
    "room": {
      "name": "Closet",
      "rtype": "closet",
      "ceiling": 96,
      "closed": true,
      "style": "regular",
      "points": [
        {
          "x": 0,
          "y": 0
        },
        {
          "x": 144,
          "y": 0
        },
        {
          "x": 144,
          "y": 144
        },
        {
          "x": 0,
          "y": 144
        }
      ],
      "cabs": [
        {
          "id": "clong-0",
          "type": "clong",
          "W": 30,
          "H": 90,
          "D": 24,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "open",
              "h": 12
            },
            {
              "k": "rod",
              "h": null
            }
          ],
          "wall": 0,
          "x": 0
        },
        {
          "id": "cdbl-1",
          "type": "cdbl",
          "W": 30,
          "H": 90,
          "D": 24,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "open",
              "h": 12
            },
            {
              "k": "rod",
              "h": null
            },
            {
              "k": "rod",
              "h": null
            }
          ],
          "wall": 0,
          "x": 30
        },
        {
          "id": "cdrw-2",
          "type": "cdrw",
          "W": 24,
          "H": 90,
          "D": 24,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "open",
              "h": 12
            },
            {
              "k": "open",
              "h": null
            },
            {
              "k": "drawer",
              "h": 10
            },
            {
              "k": "drawer",
              "h": 10
            },
            {
              "k": "drawer",
              "h": 10
            },
            {
              "k": "drawer",
              "h": 10
            }
          ],
          "wall": 0,
          "x": 60
        },
        {
          "id": "cshelf-3",
          "type": "cshelf",
          "W": 24,
          "H": 90,
          "D": 24,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "open",
              "h": 12
            },
            {
              "k": "open",
              "h": null
            }
          ],
          "wall": 0,
          "x": 84
        },
        {
          "id": "cdbl-4",
          "type": "cdbl",
          "W": 36,
          "H": 90,
          "D": 24,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "open",
              "h": 12
            },
            {
              "k": "rod",
              "h": null
            },
            {
              "k": "rod",
              "h": null
            }
          ],
          "wall": 0,
          "x": 108
        },
        {
          "id": "cpull-5",
          "type": "cpull",
          "W": 30,
          "H": 90,
          "D": 24,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "open",
              "h": 12
            },
            {
              "k": "rod",
              "h": null
            },
            {
              "k": "drawer",
              "h": 14
            },
            {
              "k": "drawer",
              "h": 14
            }
          ],
          "wall": 1,
          "x": 24
        },
        {
          "id": "cdbl-6",
          "type": "cdbl",
          "W": 30,
          "H": 90,
          "D": 24,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "open",
              "h": 12
            },
            {
              "k": "rod",
              "h": null
            },
            {
              "k": "rod",
              "h": null
            }
          ],
          "wall": 1,
          "x": 54
        },
        {
          "id": "cshelf-7",
          "type": "cshelf",
          "W": 24,
          "H": 90,
          "D": 24,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "open",
              "h": 12
            },
            {
              "k": "open",
              "h": null
            }
          ],
          "wall": 1,
          "x": 84
        },
        {
          "id": "base4-8",
          "type": "base4",
          "W": 24,
          "H": 34.5,
          "D": 24.875,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "drawer",
              "h": 6
            },
            {
              "k": "drawer",
              "h": null
            },
            {
              "k": "drawer",
              "h": null
            },
            {
              "k": "drawer",
              "h": null
            }
          ],
          "wall": 1000,
          "x": 0
        },
        {
          "id": "base4-9",
          "type": "base4",
          "W": 24,
          "H": 34.5,
          "D": 24.875,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "drawer",
              "h": 6
            },
            {
              "k": "drawer",
              "h": null
            },
            {
              "k": "drawer",
              "h": null
            },
            {
              "k": "drawer",
              "h": null
            }
          ],
          "wall": 1000,
          "x": 24
        },
        {
          "id": "base4-10",
          "type": "base4",
          "W": 24,
          "H": 34.5,
          "D": 24.875,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "drawer",
              "h": 6
            },
            {
              "k": "drawer",
              "h": null
            },
            {
              "k": "drawer",
              "h": null
            },
            {
              "k": "drawer",
              "h": null
            }
          ],
          "wall": 1001,
          "x": 0
        },
        {
          "id": "base4-11",
          "type": "base4",
          "W": 24,
          "H": 34.5,
          "D": 24.875,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "drawer",
              "h": 6
            },
            {
              "k": "drawer",
              "h": null
            },
            {
              "k": "drawer",
              "h": null
            },
            {
              "k": "drawer",
              "h": null
            }
          ],
          "wall": 1001,
          "x": 24
        }
      ],
      "openings": [],
      "islands": [
        {
          "id": "isl1",
          "slot": 0,
          "cx": 60,
          "cy": 84,
          "ang": 0,
          "L": 48
        }
      ]
    },
    "items": [
      {
        "type": "clong",
        "kind": "tall",
        "W": 30,
        "H": 90,
        "D": 24,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "open",
            "h": 12
          },
          {
            "k": "rod",
            "h": 73.88
          }
        ]
      },
      {
        "type": "cdbl",
        "kind": "tall",
        "W": 30,
        "H": 90,
        "D": 24,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "open",
            "h": 12
          },
          {
            "k": "rod",
            "h": 36.88
          },
          {
            "k": "rod",
            "h": 36.88
          }
        ]
      },
      {
        "type": "cdrw",
        "kind": "tall",
        "W": 24,
        "H": 90,
        "D": 24,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "open",
            "h": 12
          },
          {
            "k": "open",
            "h": 33.38
          },
          {
            "k": "drawer",
            "h": 10
          },
          {
            "k": "drawer",
            "h": 10
          },
          {
            "k": "drawer",
            "h": 10
          },
          {
            "k": "drawer",
            "h": 10
          }
        ]
      },
      {
        "type": "cshelf",
        "kind": "tall",
        "W": 24,
        "H": 90,
        "D": 24,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "open",
            "h": 12
          },
          {
            "k": "open",
            "h": 73.88
          }
        ]
      },
      {
        "type": "cdbl",
        "kind": "tall",
        "W": 36,
        "H": 90,
        "D": 24,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "open",
            "h": 12
          },
          {
            "k": "rod",
            "h": 36.88
          },
          {
            "k": "rod",
            "h": 36.88
          }
        ]
      },
      {
        "type": "cpull",
        "kind": "tall",
        "W": 30,
        "H": 90,
        "D": 24,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "open",
            "h": 12
          },
          {
            "k": "rod",
            "h": 45.63
          },
          {
            "k": "drawer",
            "h": 14
          },
          {
            "k": "drawer",
            "h": 14
          }
        ]
      },
      {
        "type": "cdbl",
        "kind": "tall",
        "W": 30,
        "H": 90,
        "D": 24,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "open",
            "h": 12
          },
          {
            "k": "rod",
            "h": 36.88
          },
          {
            "k": "rod",
            "h": 36.88
          }
        ]
      },
      {
        "type": "cshelf",
        "kind": "tall",
        "W": 24,
        "H": 90,
        "D": 24,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "open",
            "h": 12
          },
          {
            "k": "open",
            "h": 73.88
          }
        ]
      },
      {
        "type": "base4",
        "kind": "base",
        "W": 24,
        "H": 34.5,
        "D": 24.875,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "drawer",
            "h": 6
          },
          {
            "k": "drawer",
            "h": 8.04
          },
          {
            "k": "drawer",
            "h": 8.04
          },
          {
            "k": "drawer",
            "h": 8.04
          }
        ]
      },
      {
        "type": "base4",
        "kind": "base",
        "W": 24,
        "H": 34.5,
        "D": 24.875,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "drawer",
            "h": 6
          },
          {
            "k": "drawer",
            "h": 8.04
          },
          {
            "k": "drawer",
            "h": 8.04
          },
          {
            "k": "drawer",
            "h": 8.04
          }
        ]
      },
      {
        "type": "base4",
        "kind": "base",
        "W": 24,
        "H": 34.5,
        "D": 24.875,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "drawer",
            "h": 6
          },
          {
            "k": "drawer",
            "h": 8.04
          },
          {
            "k": "drawer",
            "h": 8.04
          },
          {
            "k": "drawer",
            "h": 8.04
          }
        ]
      },
      {
        "type": "base4",
        "kind": "base",
        "W": 24,
        "H": 34.5,
        "D": 24.875,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "drawer",
            "h": 6
          },
          {
            "k": "drawer",
            "h": 8.04
          },
          {
            "k": "drawer",
            "h": 8.04
          },
          {
            "k": "drawer",
            "h": 8.04
          }
        ]
      }
    ]
  },
  "vanity": {
    "doors": "walnut",
    "room": {
      "name": "Bathroom",
      "rtype": "vanity",
      "ceiling": 96,
      "closed": true,
      "style": "gola",
      "points": [
        {
          "x": 0,
          "y": 0
        },
        {
          "x": 132,
          "y": 0
        },
        {
          "x": 132,
          "y": 84
        },
        {
          "x": 0,
          "y": 84
        }
      ],
      "cabs": [
        {
          "id": "vlinen-0",
          "type": "vlinen",
          "W": 18,
          "H": 84,
          "D": 15,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "door",
              "h": null
            },
            {
              "k": "door",
              "h": 36
            }
          ],
          "wall": 0,
          "x": 0
        },
        {
          "id": "vsink-1",
          "type": "vsink",
          "W": 36,
          "H": 34.5,
          "D": 21,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "false",
              "h": 6
            },
            {
              "k": "door",
              "h": null
            }
          ],
          "wall": 0,
          "x": 18
        },
        {
          "id": "vdraw-2",
          "type": "vdraw",
          "W": 24,
          "H": 34.5,
          "D": 21,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "drawer",
              "h": 6
            },
            {
              "k": "drawer",
              "h": null
            },
            {
              "k": "drawer",
              "h": null
            }
          ],
          "wall": 0,
          "x": 54
        },
        {
          "id": "vsink-3",
          "type": "vsink",
          "W": 36,
          "H": 34.5,
          "D": 21,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "false",
              "h": 6
            },
            {
              "k": "door",
              "h": null
            }
          ],
          "wall": 0,
          "x": 78
        },
        {
          "id": "vlinen-4",
          "type": "vlinen",
          "W": 18,
          "H": 84,
          "D": 15,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "door",
              "h": null
            },
            {
              "k": "door",
              "h": 36
            }
          ],
          "wall": 0,
          "x": 114
        },
        {
          "id": "sinkT-5",
          "type": "sinkT",
          "W": 24,
          "H": 1,
          "D": 21,
          "legs": 0,
          "elev": 34.5,
          "hinge": "L",
          "rows": [
            {
              "k": "door",
              "h": null
            }
          ],
          "wall": 0,
          "x": 24
        },
        {
          "id": "sinkT-6",
          "type": "sinkT",
          "W": 24,
          "H": 1,
          "D": 21,
          "legs": 0,
          "elev": 34.5,
          "hinge": "L",
          "rows": [
            {
              "k": "door",
              "h": null
            }
          ],
          "wall": 0,
          "x": 84
        },
        {
          "id": "mirror-7",
          "type": "mirror",
          "W": 30,
          "H": 30,
          "D": 1,
          "legs": 0,
          "elev": 40,
          "hinge": "L",
          "rows": [
            {
              "k": "glass",
              "h": null
            }
          ],
          "wall": 0,
          "x": 21
        },
        {
          "id": "mirror-8",
          "type": "mirror",
          "W": 30,
          "H": 30,
          "D": 1,
          "legs": 0,
          "elev": 40,
          "hinge": "L",
          "rows": [
            {
              "k": "glass",
              "h": null
            }
          ],
          "wall": 0,
          "x": 81
        }
      ],
      "openings": [
        {
          "id": "window-0",
          "kind": "window",
          "wall": 1,
          "W": 36,
          "H": 40,
          "sill": 42,
          "x": 24
        }
      ]
    },
    "items": [
      {
        "type": "vlinen",
        "kind": "tall",
        "W": 18,
        "H": 84,
        "D": 15,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 1,
        "rows": [
          {
            "k": "door",
            "h": 43.88
          },
          {
            "k": "door",
            "h": 36
          }
        ]
      },
      {
        "type": "vsink",
        "kind": "base",
        "W": 36,
        "H": 34.5,
        "D": 21,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "false",
            "h": 6
          },
          {
            "k": "door",
            "h": 24.38
          }
        ]
      },
      {
        "type": "vdraw",
        "kind": "base",
        "W": 24,
        "H": 34.5,
        "D": 21,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "drawer",
            "h": 6
          },
          {
            "k": "drawer",
            "h": 12.13
          },
          {
            "k": "drawer",
            "h": 12.13
          }
        ]
      },
      {
        "type": "vsink",
        "kind": "base",
        "W": 36,
        "H": 34.5,
        "D": 21,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "false",
            "h": 6
          },
          {
            "k": "door",
            "h": 24.38
          }
        ]
      },
      {
        "type": "vlinen",
        "kind": "tall",
        "W": 18,
        "H": 84,
        "D": 15,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 1,
        "rows": [
          {
            "k": "door",
            "h": 43.88
          },
          {
            "k": "door",
            "h": 36
          }
        ]
      },
      null,
      null,
      null,
      null
    ]
  },
  "laundry": {
    "doors": null,
    "room": {
      "name": "Laundry room",
      "rtype": "laundry",
      "ceiling": 96,
      "closed": true,
      "style": "regular",
      "points": [
        {
          "x": 0,
          "y": 0
        },
        {
          "x": 126,
          "y": 0
        },
        {
          "x": 126,
          "y": 84
        },
        {
          "x": 0,
          "y": 84
        }
      ],
      "cabs": [
        {
          "id": "tall1-0",
          "type": "tall1",
          "W": 24,
          "H": 90,
          "D": 24.875,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "door",
              "h": null
            }
          ],
          "wall": 0,
          "x": 0
        },
        {
          "id": "washer-1",
          "type": "washer",
          "W": 27,
          "H": 38,
          "D": 30,
          "legs": 0,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "door",
              "h": null
            }
          ],
          "wall": 0,
          "x": 24
        },
        {
          "id": "dryer-2",
          "type": "dryer",
          "W": 27,
          "H": 38,
          "D": 30,
          "legs": 0,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "door",
              "h": null
            }
          ],
          "wall": 0,
          "x": 51
        },
        {
          "id": "sink-3",
          "type": "sink",
          "W": 30,
          "H": 34.5,
          "D": 24.875,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "door",
              "h": null
            }
          ],
          "wall": 0,
          "x": 78
        },
        {
          "id": "base3-4",
          "type": "base3",
          "W": 18,
          "H": 34.5,
          "D": 24.875,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "drawer",
              "h": 6
            },
            {
              "k": "drawer",
              "h": null
            },
            {
              "k": "drawer",
              "h": null
            }
          ],
          "wall": 0,
          "x": 108
        },
        {
          "id": "wall-5",
          "type": "wall",
          "W": 27,
          "H": 36,
          "D": 12.875,
          "legs": 0,
          "elev": 57,
          "hinge": "L",
          "rows": [
            {
              "k": "door",
              "h": null
            }
          ],
          "wall": 0,
          "x": 24
        },
        {
          "id": "wall-6",
          "type": "wall",
          "W": 27,
          "H": 36,
          "D": 12.875,
          "legs": 0,
          "elev": 57,
          "hinge": "L",
          "rows": [
            {
              "k": "door",
              "h": null
            }
          ],
          "wall": 0,
          "x": 51
        },
        {
          "id": "wall-7",
          "type": "wall",
          "W": 30,
          "H": 36,
          "D": 12.875,
          "legs": 0,
          "elev": 57,
          "hinge": "L",
          "rows": [
            {
              "k": "door",
              "h": null
            }
          ],
          "wall": 0,
          "x": 78
        },
        {
          "id": "wall-8",
          "type": "wall",
          "W": 18,
          "H": 36,
          "D": 12.875,
          "legs": 0,
          "elev": 57,
          "hinge": "L",
          "rows": [
            {
              "k": "door",
              "h": null
            }
          ],
          "wall": 0,
          "x": 108
        }
      ],
      "openings": [
        {
          "id": "door-0",
          "kind": "door",
          "wall": 1,
          "W": 32,
          "H": 80,
          "sill": 0,
          "x": 36
        }
      ]
    },
    "items": [
      {
        "type": "tall1",
        "kind": "tall",
        "W": 24,
        "H": 90,
        "D": 24.875,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "door",
            "h": 86
          }
        ]
      },
      null,
      null,
      {
        "type": "sink",
        "kind": "base",
        "W": 30,
        "H": 34.5,
        "D": 24.875,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "door",
            "h": 30.5
          }
        ]
      },
      {
        "type": "base3",
        "kind": "base",
        "W": 18,
        "H": 34.5,
        "D": 24.875,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 1,
        "rows": [
          {
            "k": "drawer",
            "h": 6
          },
          {
            "k": "drawer",
            "h": 12.13
          },
          {
            "k": "drawer",
            "h": 12.13
          }
        ]
      },
      {
        "type": "wall",
        "kind": "wall",
        "W": 27,
        "H": 36,
        "D": 12.875,
        "legs": 0,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "door",
            "h": 36
          }
        ]
      },
      {
        "type": "wall",
        "kind": "wall",
        "W": 27,
        "H": 36,
        "D": 12.875,
        "legs": 0,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "door",
            "h": 36
          }
        ]
      },
      {
        "type": "wall",
        "kind": "wall",
        "W": 30,
        "H": 36,
        "D": 12.875,
        "legs": 0,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "door",
            "h": 36
          }
        ]
      },
      {
        "type": "wall",
        "kind": "wall",
        "W": 18,
        "H": 36,
        "D": 12.875,
        "legs": 0,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 1,
        "rows": [
          {
            "k": "door",
            "h": 36
          }
        ]
      }
    ]
  },
  "ent": {
    "doors": "walnut",
    "room": {
      "name": "Built-ins & bars",
      "rtype": "ent",
      "ceiling": 96,
      "closed": true,
      "style": "gola",
      "points": [
        {
          "x": 0,
          "y": 0
        },
        {
          "x": 168,
          "y": 0
        },
        {
          "x": 168,
          "y": 120
        },
        {
          "x": 0,
          "y": 120
        }
      ],
      "cabs": [
        {
          "id": "cshelf-0",
          "type": "cshelf",
          "W": 24,
          "H": 90,
          "D": 24,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "open",
              "h": 12
            },
            {
              "k": "open",
              "h": null
            }
          ],
          "wall": 0,
          "x": 36
        },
        {
          "id": "base2-1",
          "type": "base2",
          "W": 30,
          "H": 34.5,
          "D": 24.875,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "drawer",
              "h": null
            },
            {
              "k": "drawer",
              "h": null
            }
          ],
          "wall": 0,
          "x": 60
        },
        {
          "id": "base2-2",
          "type": "base2",
          "W": 30,
          "H": 34.5,
          "D": 24.875,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "drawer",
              "h": null
            },
            {
              "k": "drawer",
              "h": null
            }
          ],
          "wall": 0,
          "x": 90
        },
        {
          "id": "cshelf-3",
          "type": "cshelf",
          "W": 24,
          "H": 90,
          "D": 24,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "open",
              "h": 12
            },
            {
              "k": "open",
              "h": null
            }
          ],
          "wall": 0,
          "x": 120
        },
        {
          "id": "bev-4",
          "type": "bev",
          "W": 24,
          "H": 34.5,
          "D": 24,
          "legs": 0,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "door",
              "h": null
            }
          ],
          "wall": 1,
          "x": 36
        },
        {
          "id": "sink-5",
          "type": "sink",
          "W": 30,
          "H": 34.5,
          "D": 24.875,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "door",
              "h": null
            }
          ],
          "wall": 1,
          "x": 60
        },
        {
          "id": "ddoor-6",
          "type": "ddoor",
          "W": 24,
          "H": 34.5,
          "D": 24.875,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "drawer",
              "h": 6
            },
            {
              "k": "door",
              "h": null
            }
          ],
          "wall": 1,
          "x": 90
        },
        {
          "id": "tv-7",
          "type": "tv",
          "W": 57,
          "H": 33,
          "D": 2.5,
          "legs": 0,
          "elev": 38,
          "hinge": "L",
          "rows": [
            {
              "k": "door",
              "h": null
            }
          ],
          "wall": 0,
          "x": 61.5
        },
        {
          "id": "wall-8",
          "type": "wall",
          "W": 30,
          "H": 18,
          "D": 12.875,
          "legs": 0,
          "elev": 75,
          "hinge": "L",
          "rows": [
            {
              "k": "door",
              "h": null
            }
          ],
          "wall": 0,
          "x": 60
        },
        {
          "id": "wall-9",
          "type": "wall",
          "W": 30,
          "H": 18,
          "D": 12.875,
          "legs": 0,
          "elev": 75,
          "hinge": "L",
          "rows": [
            {
              "k": "door",
              "h": null
            }
          ],
          "wall": 0,
          "x": 90
        },
        {
          "id": "wopen-10",
          "type": "wopen",
          "W": 24,
          "H": 36,
          "D": 12.875,
          "legs": 0,
          "elev": 57,
          "hinge": "L",
          "rows": [
            {
              "k": "open",
              "h": null
            }
          ],
          "wall": 1,
          "x": 36
        },
        {
          "id": "wglass-11",
          "type": "wglass",
          "W": 30,
          "H": 36,
          "D": 12.875,
          "legs": 0,
          "elev": 57,
          "hinge": "L",
          "rows": [
            {
              "k": "glass",
              "h": null
            }
          ],
          "wall": 1,
          "x": 60
        },
        {
          "id": "wglass-12",
          "type": "wglass",
          "W": 24,
          "H": 36,
          "D": 12.875,
          "legs": 0,
          "elev": 57,
          "hinge": "L",
          "rows": [
            {
              "k": "glass",
              "h": null
            }
          ],
          "wall": 1,
          "x": 90
        }
      ],
      "openings": []
    },
    "items": [
      {
        "type": "cshelf",
        "kind": "tall",
        "W": 24,
        "H": 90,
        "D": 24,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "open",
            "h": 12
          },
          {
            "k": "open",
            "h": 73.88
          }
        ]
      },
      {
        "type": "base2",
        "kind": "base",
        "W": 30,
        "H": 34.5,
        "D": 24.875,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "drawer",
            "h": 15.19
          },
          {
            "k": "drawer",
            "h": 15.19
          }
        ]
      },
      {
        "type": "base2",
        "kind": "base",
        "W": 30,
        "H": 34.5,
        "D": 24.875,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "drawer",
            "h": 15.19
          },
          {
            "k": "drawer",
            "h": 15.19
          }
        ]
      },
      {
        "type": "cshelf",
        "kind": "tall",
        "W": 24,
        "H": 90,
        "D": 24,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "open",
            "h": 12
          },
          {
            "k": "open",
            "h": 73.88
          }
        ]
      },
      null,
      {
        "type": "sink",
        "kind": "base",
        "W": 30,
        "H": 34.5,
        "D": 24.875,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "door",
            "h": 30.5
          }
        ]
      },
      {
        "type": "ddoor",
        "kind": "base",
        "W": 24,
        "H": 34.5,
        "D": 24.875,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "drawer",
            "h": 6
          },
          {
            "k": "door",
            "h": 24.38
          }
        ]
      },
      null,
      {
        "type": "wall",
        "kind": "wall",
        "W": 30,
        "H": 18,
        "D": 12.875,
        "legs": 0,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "door",
            "h": 18
          }
        ]
      },
      {
        "type": "wall",
        "kind": "wall",
        "W": 30,
        "H": 18,
        "D": 12.875,
        "legs": 0,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "door",
            "h": 18
          }
        ]
      },
      {
        "type": "wopen",
        "kind": "wall",
        "W": 24,
        "H": 36,
        "D": 12.875,
        "legs": 0,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "open",
            "h": 36
          }
        ]
      },
      {
        "type": "wglass",
        "kind": "wall",
        "W": 30,
        "H": 36,
        "D": 12.875,
        "legs": 0,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "glass",
            "h": 36
          }
        ]
      },
      {
        "type": "wglass",
        "kind": "wall",
        "W": 24,
        "H": 36,
        "D": 12.875,
        "legs": 0,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "glass",
            "h": 36
          }
        ]
      }
    ]
  },
  "office": {
    "doors": "oak",
    "room": {
      "name": "Home office",
      "rtype": "office",
      "ceiling": 96,
      "closed": true,
      "style": "regular",
      "points": [
        {
          "x": 0,
          "y": 0
        },
        {
          "x": 144,
          "y": 0
        },
        {
          "x": 144,
          "y": 96
        },
        {
          "x": 0,
          "y": 96
        }
      ],
      "cabs": [
        {
          "id": "cshelf-0",
          "type": "cshelf",
          "W": 24,
          "H": 90,
          "D": 24,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "open",
              "h": 12
            },
            {
              "k": "open",
              "h": null
            }
          ],
          "wall": 0,
          "x": 0
        },
        {
          "id": "deskd-1",
          "type": "deskd",
          "W": 18,
          "H": 29,
          "D": 24,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "drawer",
              "h": 6
            },
            {
              "k": "drawer",
              "h": null
            },
            {
              "k": "drawer",
              "h": null
            }
          ],
          "wall": 0,
          "x": 24
        },
        {
          "id": "deskk-2",
          "type": "deskk",
          "W": 36,
          "H": 4,
          "D": 24,
          "legs": 0,
          "elev": 25,
          "hinge": "L",
          "rows": [
            {
              "k": "drawer",
              "h": null
            }
          ],
          "wall": 0,
          "x": 42
        },
        {
          "id": "deskd-3",
          "type": "deskd",
          "W": 18,
          "H": 29,
          "D": 24,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "drawer",
              "h": 6
            },
            {
              "k": "drawer",
              "h": null
            },
            {
              "k": "drawer",
              "h": null
            }
          ],
          "wall": 0,
          "x": 78
        },
        {
          "id": "cshelf-4",
          "type": "cshelf",
          "W": 24,
          "H": 90,
          "D": 24,
          "legs": 4,
          "elev": 0,
          "hinge": "L",
          "rows": [
            {
              "k": "open",
              "h": 12
            },
            {
              "k": "open",
              "h": null
            }
          ],
          "wall": 0,
          "x": 96
        },
        {
          "id": "wall-5",
          "type": "wall",
          "W": 18,
          "H": 36,
          "D": 12.875,
          "legs": 0,
          "elev": 57,
          "hinge": "L",
          "rows": [
            {
              "k": "door",
              "h": null
            }
          ],
          "wall": 0,
          "x": 24
        },
        {
          "id": "wopen-6",
          "type": "wopen",
          "W": 36,
          "H": 36,
          "D": 12.875,
          "legs": 0,
          "elev": 57,
          "hinge": "L",
          "rows": [
            {
              "k": "open",
              "h": null
            }
          ],
          "wall": 0,
          "x": 42
        },
        {
          "id": "wall-7",
          "type": "wall",
          "W": 18,
          "H": 36,
          "D": 12.875,
          "legs": 0,
          "elev": 57,
          "hinge": "L",
          "rows": [
            {
              "k": "door",
              "h": null
            }
          ],
          "wall": 0,
          "x": 78
        }
      ],
      "openings": [
        {
          "id": "window-0",
          "kind": "window",
          "wall": 1,
          "W": 36,
          "H": 40,
          "sill": 42,
          "x": 30
        }
      ]
    },
    "items": [
      {
        "type": "cshelf",
        "kind": "tall",
        "W": 24,
        "H": 90,
        "D": 24,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "open",
            "h": 12
          },
          {
            "k": "open",
            "h": 73.88
          }
        ]
      },
      {
        "type": "deskd",
        "kind": "base",
        "W": 18,
        "H": 29,
        "D": 24,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 1,
        "rows": [
          {
            "k": "drawer",
            "h": 6
          },
          {
            "k": "drawer",
            "h": 9.38
          },
          {
            "k": "drawer",
            "h": 9.38
          }
        ]
      },
      {
        "type": "deskk",
        "kind": "base",
        "W": 36,
        "H": 4,
        "D": 24,
        "legs": 0,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "drawer",
            "h": 4
          }
        ]
      },
      {
        "type": "deskd",
        "kind": "base",
        "W": 18,
        "H": 29,
        "D": 24,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 1,
        "rows": [
          {
            "k": "drawer",
            "h": 6
          },
          {
            "k": "drawer",
            "h": 9.38
          },
          {
            "k": "drawer",
            "h": 9.38
          }
        ]
      },
      {
        "type": "cshelf",
        "kind": "tall",
        "W": 24,
        "H": 90,
        "D": 24,
        "legs": 4,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "open",
            "h": 12
          },
          {
            "k": "open",
            "h": 73.88
          }
        ]
      },
      {
        "type": "wall",
        "kind": "wall",
        "W": 18,
        "H": 36,
        "D": 12.875,
        "legs": 0,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 1,
        "rows": [
          {
            "k": "door",
            "h": 36
          }
        ]
      },
      {
        "type": "wopen",
        "kind": "wall",
        "W": 36,
        "H": 36,
        "D": 12.875,
        "legs": 0,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 2,
        "rows": [
          {
            "k": "open",
            "h": 36
          }
        ]
      },
      {
        "type": "wall",
        "kind": "wall",
        "W": 18,
        "H": 36,
        "D": 12.875,
        "legs": 0,
        "shape": null,
        "pan": null,
        "gola": 0,
        "doors": 1,
        "rows": [
          {
            "k": "door",
            "h": 36
          }
        ]
      }
    ]
  }
};
