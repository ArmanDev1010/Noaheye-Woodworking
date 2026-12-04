"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const RequestContext = createContext(null);

// The free measure dialog and the phone menu: whether each is open, and the
// one place that locks the page's scroll while either is (LeTara's rule: a
// second lock elsewhere fights this one). `openRequest({ project })` opens
// the dialog with that project picked.
//
// Even locked, an iPhone scrolls the page under the dialog to bring a field
// above its keyboard and leaves it there; once no field has focus, the page
// goes back to where it was (LeTara's fix).
export function RequestProvider({ children }) {
  const [request, setRequest] = useState(null); // null, or { project }
  const [menuOpen, setMenuOpen] = useState(false);

  const openRequest = useCallback((preset = {}) => {
    setMenuOpen(false);
    setRequest({ project: preset.project ?? null });
  }, []);
  const closeRequest = useCallback(() => setRequest(null), []);

  const locked = request !== null || menuOpen;
  useEffect(() => {
    if (!locked) return;
    const y = window.scrollY;
    let timer;
    const settle = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (document.activeElement?.matches("input, textarea, select")) return;
        if (Math.abs(window.scrollY - y) > 1) window.scrollTo({ top: y, behavior: "instant" });
      }, 350);
    };
    document.body.style.overflow = "hidden";
    document.addEventListener("focusout", settle);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("focusout", settle);
      document.body.style.overflow = "";
    };
  }, [locked]);

  const value = useMemo(
    () => ({ request, openRequest, closeRequest, menuOpen, setMenuOpen }),
    [request, openRequest, closeRequest, menuOpen],
  );
  return <RequestContext.Provider value={value}>{children}</RequestContext.Provider>;
}

export function useRequest() {
  const ctx = useContext(RequestContext);
  if (!ctx) throw new Error("useRequest must be used inside RequestProvider");
  return ctx;
}
