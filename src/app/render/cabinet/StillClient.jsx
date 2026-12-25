"use client";

import { useEffect, useMemo, useRef } from "react";
import CabinetViewer from "@/components/Cabinets/CabinetViewer";
import { DEFAULT_PANEL, interiorById, panelById } from "@/lib/cabinets/panels";

export default function StillClient({ q }) {
  const handle = useRef(null);
  const size = Number(q.size) || 1200;
  const config = useMemo(
    () => ({
      layout: "base-2-door-1-drawer",
      w: Number(q.w) || 36,
      h: Number(q.h) || 30.5,
      d: Number(q.d) || 24,
      panel: panelById(q.panel) ?? panelById(DEFAULT_PANEL),
      grain: q.grain || "vertical",
      matched: q.matched === "1",
      interior: interiorById(q.interior),
    }),
    [q],
  );
  useEffect(() => {
    const t = setInterval(() => {
      const h = handle.current;
      if (!h || !h.ready()) return;
      h.snap(q.open === "0" ? 0 : 1);
      h.pose(q.pose || "three", true);
      // pose() animates; a still wants it there
      h.render();
      window.__cabinetReady = true;
      clearInterval(t);
    }, 150);
    return () => clearInterval(t);
  }, [q]);
  return (
    <div style={{ width: size, height: Number(q.height) || size, background: q.bg || "#ecebe8" }}>
      <CabinetViewer config={config} still handle={handle} />
    </div>
  );
}
