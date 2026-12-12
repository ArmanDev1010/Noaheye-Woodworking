// The homepage's live planner (Home/PlannerLive, 12-12): the kitchen it
// opens in the real planner (the one in the planner's screenshots: an L with
// the window over the sink, the range under its hood, an island; handleless),
// its cabinets in the order they're built as it comes into view (along wall
// A, wall B, the island, then what hangs), and each one's part of the
// planner's priceInput (null: an appliance, which isn't priced), so the
// homepage's server works out the estimate after each cabinet, and for each
// door style and material, with the prices saved at /admin/prices.
// Written by the scratchpad's pl2/mkdemo.cjs from the planner itself.
export const PLANNER_DEMO = {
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
};
