"use client";

import { useState } from "react";
import { PiSignOut } from "react-icons/pi";

export default function SignOut() {
  const [busy, setBusy] = useState(false);
  const out = async () => {
    setBusy(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      window.location.assign("/admin/login");
    }
  };
  return (
    <button
      type="button"
      onClick={out}
      disabled={busy}
      className="flex items-center gap-1.5 rounded-full px-3.5 py-2 font-display text-[13.5px] font-semibold text-cream/75 transition-colors hover:bg-cream/[0.08] hover:text-cream"
    >
      <PiSignOut className="h-4 w-4" aria-hidden="true" />
      Sign out
    </button>
  );
}
