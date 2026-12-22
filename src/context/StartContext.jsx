"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const StartContext = createContext(null);

// The "Start your project" dialog and the phone menu: whether each is
// open, and the one place that locks the page's scroll while either is
// (LeTara's rule: a second lock elsewhere fights this one).
// `openStart({ room })` opens the dialog with that room picked (the
// navbar's Services); `{ path: "questions" }` opens it on the questions
// instead of the choice (the hero's "Plan my cabinets" did until 12-06; it
// opens the choice now, the user: "it would open the 2 options").
//
// Even locked, an iPhone scrolls the page under the dialog to bring a field
// above its keyboard and leaves it there; once no field has focus, the page
// goes back to where it was (LeTara's fix).
export function StartProvider({ children }) {
  const [start, setStart] = useState(null); // null, or { room, path, at }
  const [menuOpen, setMenuOpen] = useState(false);
  // the shop's order dialog (Shop/OrderDialog), locked here too, and the
  // saved pieces' (Shop/SavedDialog, from the navbar's heart)
  const [orderOpen, setOrderOpen] = useState(false);
  const [savedOpen, setSavedOpen] = useState(false);

  const openStart = useCallback((preset = {}) => {
    setMenuOpen(false);
    setStart({ room: preset.room ?? null, path: preset.path ?? null, at: Date.now() });
  }, []);
  const closeStart = useCallback(() => setStart(null), []);

  const locked = start !== null || menuOpen || orderOpen || savedOpen;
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
    () => ({ start, openStart, closeStart, menuOpen, setMenuOpen, orderOpen, setOrderOpen, savedOpen, setSavedOpen }),
    [start, openStart, closeStart, menuOpen, orderOpen, savedOpen],
  );
  return <StartContext.Provider value={value}>{children}</StartContext.Provider>;
}

export function useStartDialog() {
  const ctx = useContext(StartContext);
  if (!ctx) throw new Error("useStartDialog must be used inside StartProvider");
  return ctx;
}
