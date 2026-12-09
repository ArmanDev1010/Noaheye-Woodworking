"use client";

import { useState } from "react";
import { PiEye, PiEyeSlash } from "react-icons/pi";

export default function LoginForm({ next, configured }) {
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState(configured ? "" : "The admin isn't set up on this server yet: it needs ADMIN_PASSWORD.");

  const submit = async (event) => {
    event.preventDefault();
    if (!password) {
      setProblem("Type your password.");
      return;
    }
    setBusy(true);
    setProblem("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "That didn't work. Try again.");
      window.location.assign(next);
    } catch (error) {
      setProblem(error.message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="mt-6" noValidate>
      <label htmlFor="admin-password" className="font-display text-[13px] font-semibold text-ink">
        Password
      </label>
      <div className="relative mt-1.5">
        <input
          id="admin-password"
          type={show ? "text" : "password"}
          autoComplete="current-password"
          autoFocus
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (problem && configured) setProblem("");
          }}
          aria-invalid={problem && configured ? "true" : undefined}
          aria-describedby={problem ? "admin-problem" : undefined}
          className={`block h-[52px] w-full rounded-[14px] border bg-white pl-4 pr-12 text-[16px] text-ink outline-none transition-[border-color,box-shadow] focus:border-bark focus:shadow-[0_0_0_3px_rgb(75_60_48/0.15)] ${problem && configured ? "border-error" : "border-line"}`}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          className="absolute right-1.5 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full text-muted transition-colors hover:bg-stone hover:text-ink"
          aria-label={show ? "Hide the password" : "Show the password"}
          aria-pressed={show}
        >
          {show ? <PiEyeSlash className="h-5 w-5" aria-hidden="true" /> : <PiEye className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>
      {problem && (
        <p id="admin-problem" role="alert" className="mt-2 text-[14px] font-medium text-error">
          {problem}
        </p>
      )}
      <button type="submit" disabled={busy || !configured} className="btn btn-bark mt-6 w-full">
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
