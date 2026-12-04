"use client";

import { useRequest } from "@/context/RequestContext";

// A button that opens the free measure dialog (with `project` picked).
export default function RequestButton({ project = null, className = "", children = "Book a free measure", ...rest }) {
  const { openRequest } = useRequest();
  return (
    <button type="button" onClick={() => openRequest({ project })} className={className} {...rest}>
      {children}
    </button>
  );
}
