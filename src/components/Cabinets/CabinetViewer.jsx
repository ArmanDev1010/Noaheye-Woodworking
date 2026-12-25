"use client";

import { useEffect, useImperativeHandle, useRef, useState } from "react";

// The cabinet in 3D (Cabinets/cabinetScene), drawn into a canvas that fills its
// parent. three.js is loaded when this mounts, so nothing else on the site
// pays for it. `config` is what to draw; the page changes it as they pick and
// the cabinet is rebuilt in place. `handle` gives the page open/shut, the
// views and the openness. The context is let go of when the page goes.
export default function CabinetViewer({ config, still = false, handle, onState, className = "" }) {
  const canvas = useRef(null);
  const ctl = useRef(null);
  const latest = useRef(config);
  const [status, setStatus] = useState("loading"); // loading | ready | none
  latest.current = config;

  useImperativeHandle(
    handle,
    () => ({
      setOpen: (v) => ctl.current?.setOpen(v),
      openness: () => ctl.current?.openness() ?? "shut",
      pose: (name, instant) => ctl.current?.pose(name, instant),
      snap: (v) => ctl.current?.snap(v),
      render: () => ctl.current?.render(),
      ready: () => ctl.current?.ready() ?? false,
    }),
    [],
  );

  useEffect(() => {
    let dead = false;
    let c = null;
    (async () => {
      try {
        const m = await import("./cabinetScene");
        if (dead) return;
        c = m.createCabinet(canvas.current, { still, onChange: (what) => onState?.(what) });
        ctl.current = c;
        c.setConfig(latest.current);
        setStatus("ready");
        if (still) c.snap(1);
        else window.setTimeout(() => !dead && c.setOpen(1), 500);
        onState?.("ready");
      } catch {
        if (!dead) setStatus("none");
      }
    })();
    return () => {
      dead = true;
      ctl.current = null;
      c?.dispose();
    };
    // the scene is made once; the effect below follows the config
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    ctl.current?.setConfig(config);
  }, [config]);

  return (
    <div className={`relative h-full w-full ${className}`}>
      <canvas ref={canvas} className="block h-full w-full touch-pan-y cursor-grab active:cursor-grabbing" aria-label="The cabinet in 3D. Drag to turn it, scroll to come closer, click a door to open it." role="img" />
      {status === "none" && <p className="pointer-events-none absolute inset-0 grid place-items-center px-6 text-center text-sm text-muted">The 3D view needs WebGL, which this browser doesn&rsquo;t have on.</p>}
    </div>
  );
}
