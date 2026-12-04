"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRequest } from "@/context/RequestContext";

// On a phone (under 700px), the two things to do, always in reach once the
// hero has scrolled past: Tigran's own prototype had a "book a measure"
// strip like this. It steps aside at the free measure section and the
// footer (the form is right there), and while the menu or a dialog is open.
export default function MobileBar() {
  const { menuOpen, request, openRequest } = useRequest();
  const [past, setPast] = useState(false);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const onScroll = () => setPast(window.scrollY > window.innerHeight * 0.7);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const ends = [document.getElementById("measure"), document.querySelector("footer")].filter(Boolean);
    const seen = new Set();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) e.isIntersecting ? seen.add(e.target) : seen.delete(e.target);
      setAtEnd(seen.size > 0);
    });
    ends.forEach((el) => io.observe(el));
    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, []);

  const show = past && !atEnd && !menuOpen && !request;

  return (
    <div
      data-show={show}
      inert={!show}
      className="mobile-bar fixed inset-x-0 bottom-0 z-[90] px-3 pb-[max(12px,env(safe-area-inset-bottom))] 700:hidden"
    >
      <div className="flex gap-2 rounded-[18px] bg-coal/95 p-2 shadow-[0_18px_40px_-12px_rgb(0_0_0/0.5)] backdrop-blur-md">
        <Link href="/design" className="btn btn-sm btn-red flex-1">
          Design in 3D
        </Link>
        <button type="button" onClick={() => openRequest()} className="btn btn-sm btn-line-dark flex-1">
          Free measure
        </button>
      </div>
    </div>
  );
}
