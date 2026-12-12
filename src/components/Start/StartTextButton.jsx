"use client";

import { useStartDialog } from "@/context/StartContext";

// Words that open the Start dialog (the room picked, if one is given), for
// server-rendered text such as the questions' answers.
export default function StartTextButton({ room = null, className = "", children }) {
  const { openStart } = useStartDialog();
  return (
    <button type="button" onClick={() => openStart(room ? { room } : {})} aria-haspopup="dialog" className={className}>
      {children}
    </button>
  );
}
