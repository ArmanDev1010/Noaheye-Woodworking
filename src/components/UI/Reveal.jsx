"use client";

import { useEffect, useRef } from "react";

// One shared IntersectionObserver for every block that rises in as it
// scrolls into view. It marks the block data-reveal="in"; the CSS
// (globals.css) does the rest, on the compositor.
let observer = null;
function observe(el) {
  if (!observer) {
    observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.dataset.reveal = "in";
            observer.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -12% 0px" }
    );
  }
  observer.observe(el);
  return () => observer.unobserve(el);
}

export default function Reveal({ as: Tag = "div", delay = 0, className = "", children, ...rest }) {
  const ref = useRef(null);
  useEffect(() => observe(ref.current), []);
  return (
    <Tag ref={ref} data-reveal="" className={className} style={delay ? { "--d": `${delay}ms` } : undefined} {...rest}>
      {children}
    </Tag>
  );
}
