"use client";

import { useEffect, useState } from "react";
import Dialog from "@/components/UI/Dialog";
import RequestForm from "@/components/Request/RequestForm";
import Thanks from "@/components/Request/Thanks";
import { useRequest } from "@/context/RequestContext";

// The free measure request, in a dialog. Opened by every "Book a free
// measure" button (RequestButton, through RequestContext); mounted once, in
// the site's layout.
export default function RequestDialog() {
  const { request, closeRequest } = useRequest();
  const [sent, setSent] = useState(null);
  const [key, setKey] = useState(0);

  // each time it opens, a fresh form (with the project it was opened for)
  useEffect(() => {
    if (!request) return;
    setSent(null);
    setKey((k) => k + 1);
  }, [request]);

  return (
    <Dialog open={!!request} onClose={closeRequest} labelId="request-title">
      <div className="px-5 pb-8 pt-7 550:px-9 550:pb-10 550:pt-9">
        {sent ? (
          <Thanks name={sent.name} onDone={closeRequest} headingId="request-title" />
        ) : (
          <>
            <p className="pointer-events-none pr-12 font-cond text-[13px] font-semibold uppercase tracking-[0.24em] text-red">
              Free measure
            </p>
            <h2 id="request-title" className="pointer-events-none mt-3 pr-12 font-head text-[28px] font-extrabold leading-tight 550:text-[34px]">
              Book a free measure.
            </h2>
            <p className="pointer-events-none mt-3 max-w-[34em] text-[16px] leading-relaxed text-soft">
              Tell us about your room and we&apos;ll call you to set a time. Already drew it in the designer? Send it from
              there, and we get every cabinet and its size.
            </p>
            <div className="mt-7">
              <RequestForm key={key} project={request?.project ?? null} onSent={setSent} />
            </div>
          </>
        )}
      </div>
    </Dialog>
  );
}
