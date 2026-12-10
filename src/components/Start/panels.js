// The doors and drawers of a cabinet's face, each with where its pull goes:
// the Start drawings (Start/BuildStage) and the Projects foot's sketch
// (Projects/sketchScene) lay out their fronts with it. `p` is the cabinet
// (its front kind, hinge side, height off the floor), `f` its face as
// {x, y, w, h} with y running down.

const GAP = 0.22; // between doors

export function panelsOf(p, f) {
  const out = [];
  const add = (px, py, pw, ph, pull) => out.push({ x: px + GAP, y: py + GAP, w: pw - GAP * 2, h: ph - GAP * 2, pull });
  const hingeRight = p.hinge !== "left";
  const isUpper = p.y >= 40;
  const doorPull = (px, pw, py, ph, right) => {
    const len = Math.min(8, ph * 0.3);
    const px2 = right ? px + pw - 2.4 : px + 1.8;
    const at = isUpper ? py + ph - 2.5 - len : ph > 40 ? Math.min(py + ph - len - 3, py + ph * 0.42) : py + 2.5;
    return { o: "v", x: px2, y: at, len };
  };
  const drawerPull = (px, pw, py, ph) => {
    const len = Math.min(10, pw * 0.42);
    return { o: "h", x: px + pw / 2 - len / 2, y: py + Math.min(3, ph / 2 - 0.4), len };
  };
  const stack = (ratios) => {
    let py = f.y;
    for (const k of ratios) {
      const ph = f.h * k;
      add(f.x, py, f.w, ph, drawerPull(f.x, f.w, py, ph));
      py += ph;
    }
  };

  switch (p.front) {
    case "door":
    case "glass":
    case "dw":
      add(f.x, f.y, f.w, f.h, p.front === "dw" ? drawerPull(f.x, f.w, f.y, f.h) : doorPull(f.x, f.w, f.y, f.h, !hingeRight));
      if (p.front === "glass") out[out.length - 1].glass = true;
      break;
    case "doors":
      add(f.x, f.y, f.w / 2, f.h, doorPull(f.x, f.w / 2, f.y, f.h, true));
      add(f.x + f.w / 2, f.y, f.w / 2, f.h, doorPull(f.x + f.w / 2, f.w / 2, f.y, f.h, false));
      break;
    case "drawer1":
      stack([1]);
      break;
    case "drawers2":
      stack([0.5, 0.5]);
      break;
    case "drawers3":
      stack([0.24, 0.38, 0.38]);
      break;
    case "drawers4":
      stack([0.22, 0.22, 0.28, 0.28]);
      break;
    case "tall2": {
      const lower = f.h * 0.6;
      const up = f.h - lower;
      const right = !hingeRight;
      const len = 8;
      const px = right ? f.x + f.w - 2.4 : f.x + 1.8;
      add(f.x, f.y, f.w, up, { o: "v", x: px, y: f.y + up - 2.5 - len, len });
      add(f.x, f.y + up, f.w, lower, { o: "v", x: px, y: f.y + up + 2.5, len });
      break;
    }
    case "lift4":
      for (let k = 0; k < 4; k++) {
        const pw = f.w / 4;
        const len = Math.min(9, pw * 0.4);
        add(f.x + pw * k, f.y, pw, f.h, { o: "h", x: f.x + pw * k + pw / 2 - len / 2, y: f.y + f.h - 2.4, len });
      }
      break;
    default:
      add(f.x, f.y, f.w, f.h, null);
  }
  return out;
}
