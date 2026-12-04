/* ===== Noaheye website bridge =====
   Put here by the website (scripts/import-planner.mjs), inside the
   designer's own script so it can reach the drawing. The page around the
   designer (app/design, components/Design/DesignApp) calls these:

     summary()        the room in words: type, style, walls, cabinets, openings
     snapshot()       summary(), the room's data, and pictures of it (the plan,
                      each wall that has something on it, and the 3D render)
     startRoom(kind)  opens a room of that kind (kitchen, vanity, closet,
                      laundry, office, ent, other) unless the visitor already
                      drew something, which is never put away
     open(json)       opens a design file the website emailed (design.json)
     startOver()      the designer's own "erase drawing" (Undo brings it back)

   Everything runs in one go, so the screen never shows the views it passes
   through. */
window.noaheyeBridge = (function () {
  const KINDS = ROOM_TYPES.map((t) => t[0]);
  const MAX_W = 1600;

  // the canvases, drawn into one picture no wider than MAX_W, as a JPEG
  function grab(canvases) {
    const w0 = canvases[0].width, h0 = canvases[0].height;
    if (!w0 || !h0) return null;
    const k = Math.min(1, MAX_W / w0), out = document.createElement("canvas");
    out.width = Math.round(w0 * k);
    out.height = Math.round(h0 * k);
    const o = out.getContext("2d");
    o.fillStyle = "#ffffff";
    o.fillRect(0, 0, out.width, out.height);
    canvases.forEach((c) => { try { o.drawImage(c, 0, 0, out.width, out.height); } catch (e) {} });
    return out.toDataURL("image/jpeg", 0.82);
  }

  const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  function summary() {
    const r = room(), ok = (c) => validWall(r, c.wall);
    return {
      name: r.name || "",
      kind: rtypeOf(r),
      type: rtypeLabel(rtypeOf(r)),
      style: golaRoom(r) ? "Gola (handleless)" : "Regular frameless",
      ceiling: fmt(r.ceiling),
      walls: wallsOf(r).map((_, i) => ({ name: sideName(i, true), length: fmt(wallLen(r, i)), open: isOpen(r, i) })),
      islands: islsOf(r).map((s) => fmt(s.L)),
      items: numberedCabs().filter(ok).map((c) => ({ n: cabNum(c), name: TYPES[c.type].name, wall: sideName(c.wall, true), w: fmt(c.W), h: fmt(c.H), d: fmt(c.D) })),
      openings: opsOf(r).filter((o) => validWall(r, o.wall)).map((o) => ({ kind: OPDEF[o.kind].name, wall: sideName(o.wall, true), w: fmt(o.W), h: fmt(o.H) })),
    };
  }

  function snapshot() {
    const r = room();
    const keep = {
      tab, sel, selCab, selOp, selIsl, selDot, render3D, photo3D,
      view: Object.assign({}, view), fz: Object.assign({}, fz), cam: cam3 ? Object.assign({}, cam3) : null,
    };
    const images = [];
    try {
      closeSheet();
      selCab = null; selOp = null; selIsl = null; selDot = -1; gapShow = null;
      // the plan, the whole room in view
      setTab("top"); sel = -1; fit(); draw();
      images.push({ name: "plan", label: "Plan", url: grab([cv]) });
      // each wall with cabinets, a window or a door on it, from the front
      const sides = sidesOf(r).filter((i) => cabsOf(r).some((c) => c.wall === i) || opsOf(r).some((o) => o.wall === i)).slice(0, 6);
      if (sides.length) {
        setTab("front");
        sides.forEach((i) => {
          sel = i; fz = { z: 1, px: 0, py: 0 };
          fillFrontBar(); draw();
          images.push({ name: slug(sideName(i, true)), label: sideName(i, true), url: grab([cv]) });
        });
      }
      // the 3D view, rendered
      setTab("3d"); render3D = true; photo3D = false; draw();
      images.push({ name: "3d", label: "3D", url: grab(usedGL ? [$("gl"), cv] : [cv]) });
    } finally {
      render3D = keep.render3D; photo3D = keep.photo3D;
      setTab(keep.tab);
      sel = keep.sel; selCab = keep.selCab; selOp = keep.selOp; selIsl = keep.selIsl; selDot = keep.selDot;
      view = keep.view; fz = keep.fz;
      if (keep.cam) cam3 = keep.cam;
      if (typeof paintModes === "function") paintModes();
      updateActions(); updateHint();
      if (tab === "front") fillFrontBar();
      draw();
    }
    return { summary: summary(), room: JSON.parse(JSON.stringify(r)), images: images.filter((x) => x.url) };
  }

  const blank = (r) => !cabsOf(r).length && !opsOf(r).length && !islsOf(r).length;

  function startRoom(kind) {
    if (!KINDS.includes(kind)) return false;
    const cur = room();
    if (rtypeOf(cur) === kind) return true;
    if (!blank(cur)) return false;
    // the empty room makes way for one of the kind asked for
    data.rooms = data.rooms.filter((x) => x.id !== cur.id);
    const r = { id: uid(), name: autoName(kind), rtype: kind, ceiling: cur.ceiling || 96, closed: true, points: squarePts(), cabs: [] };
    if (kind === "vanity") { r.points = [{ x: 0, y: 0 }, { x: 72, y: 0 }, { x: 72, y: 60 }, { x: 0, y: 60 }]; r.openW = [false, false, true, false]; }
    data.rooms.unshift(r);
    data.currentId = r.id;
    switchedRoom();
    return true;
  }

  function open(json) {
    const src = typeof json === "string" ? JSON.parse(json) : json;
    if (!src || !Array.isArray(src.points) || src.points.length < 2) throw new Error("This isn't a design file.");
    const r = Object.assign({}, src, { id: uid(), name: src.name || "Customer design" });
    data.rooms.unshift(r);
    data.currentId = r.id;
    switchedRoom();
    return true;
  }

  return {
    summary,
    snapshot,
    startRoom,
    open,
    startOver: () => wipeCurrent(),
    hasWork: () => !blank(room()),
  };
})();
/* ===== end of the website bridge ===== */
