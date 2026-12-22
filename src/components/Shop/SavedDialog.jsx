"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { HiOutlineHeart, HiXMark } from "react-icons/hi2";
import Dialog from "@/components/UI/Dialog";
import PillButton from "@/components/UI/PillButton";
import { SHOP_PATH, dollars, itemPath, pickOf, pickWords, photosFor, pluralOf, priceOf, sizeOf, sizeLabel } from "@/lib/shop/fields";
import { unsave, useSaved } from "@/lib/saved";

// The pieces saved for later (lib/saved), from the navbar's heart: each as
// it was picked, its photo, its words and its price as the shop has it now
// (/api/shop: the pieces its pages show), a way back to its page with those
// picks (to order it there) and a way to let it go. A piece no longer in
// the shop says so.

let catalog = null; // the shop's pieces, once a page

async function loadShop() {
  if (!catalog) {
    catalog = fetch("/api/shop")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d) => d.items ?? [])
      .catch((e) => {
        catalog = null;
        throw e;
      });
  }
  return catalog;
}

export default function SavedDialog({ open, onClose }) {
  const labelId = useId();
  const saved = useSaved();
  const [items, setItems] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!open || items) return;
    let live = true;
    setFailed(false);
    loadShop()
      .then((list) => live && setItems(list))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [open, items]);

  return (
    <Dialog open={open} onClose={onClose} labelId={labelId} size="md">
      <div className="px-5 pb-6 pt-6 550:px-8 550:pb-8 550:pt-8">
        <h2 id={labelId} className="pointer-events-none pr-14 font-title text-[30px] font-[450] leading-[1.1] tracking-[-0.01em] text-ink 550:text-[34px]">
          Saved for later
        </h2>
        {saved.length > 0 ? (
          <>
            <p className="pointer-events-none mt-2 text-[15px] leading-relaxed text-muted">Kept on this device. Open one to order it as you picked it.</p>
            <ul className="mt-5 divide-y divide-line border-y border-line">
              {saved.map((s) => (
                <Row key={s.id} entry={s} items={items} failed={failed} onClose={onClose} />
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <p className="pointer-events-none text-[14px] text-muted">Nothing is charged online: we call you to go over an order.</p>
              <Link
                href={SHOP_PATH}
                onClick={onClose}
                className="font-display text-[14px] font-semibold text-ink underline decoration-oak decoration-2 underline-offset-[5px] transition-colors hover:text-bark"
              >
                See the whole shop
              </Link>
            </div>
          </>
        ) : (
          <div className="mt-6 flex flex-col items-start gap-4 rounded-[20px] bg-stone px-5 py-7 550:px-7">
            <span className="pointer-events-none grid h-12 w-12 place-items-center rounded-full bg-white text-[#b5492c]">
              <HiOutlineHeart className="h-6 w-6" aria-hidden="true" />
            </span>
            <p className="pointer-events-none max-w-[30em] text-[16px] leading-relaxed text-ink/80">
              Nothing saved yet. Tap the heart on a piece in the shop to keep it here, in the size and finish you picked.
            </p>
            <PillButton look="bark" href={SHOP_PATH} onClick={onClose}>
              See the shop
            </PillButton>
          </div>
        )}
      </div>
    </Dialog>
  );
}

function Row({ entry, items, failed, onClose }) {
  const item = items?.find((i) => i.id === entry.id);
  const remove = (
    <button
      type="button"
      onClick={() => unsave(entry.id)}
      aria-label={item ? `Take the ${item.name.toLowerCase()} off your saved pieces` : "Take it off your saved pieces"}
      className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line text-muted transition-colors hover:border-bark hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak"
    >
      <HiXMark className="h-4 w-4" aria-hidden="true" />
    </button>
  );

  // the shop still loading (or out of reach): a quiet row
  if (!items) {
    return (
      <li className="flex items-center gap-4 py-4">
        <span className="h-[72px] w-[96px] shrink-0 animate-pulse rounded-[12px] bg-stone" />
        <span className="flex-1 text-[14px] text-muted">{failed ? "This piece couldn't be loaded. Try again in a moment." : ""}</span>
        {remove}
      </li>
    );
  }
  if (!item) {
    return (
      <li className="flex items-center gap-4 py-4">
        <span className="h-[72px] w-[96px] shrink-0 rounded-[12px] bg-stone" />
        <span className="pointer-events-none flex-1 text-[14.5px] leading-snug text-muted">This piece isn&apos;t in the shop anymore.</span>
        {remove}
      </li>
    );
  }

  const q = new URLSearchParams(entry.query);
  const pick = pickOf(item, q);
  const qty = Math.min(6, Math.max(1, Number(q.get("qty")) || 1));
  const each = priceOf(item, pick);
  const size = sizeOf(item, pick);
  const photo = photosFor(item, pick)[0];
  const href = `${itemPath(item)}?${entry.query}`;
  const words = [size ? sizeLabel(size) : null, ...pickWords(item, pick)].filter(Boolean).join(", ");
  return (
    <li className="flex items-start gap-4 py-4">
      <Link href={href} onClick={onClose} tabIndex={-1} aria-hidden="true" className="relative h-[72px] w-[96px] shrink-0 overflow-hidden rounded-[12px] bg-[#eadcc6] 550:h-[84px] 550:w-[112px]">
        {photo && <Image src={photo.src} alt="" fill sizes="112px" className="object-cover" />}
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <Link
            href={href}
            onClick={onClose}
            data-name={item.name}
            className="min-w-0 truncate font-title text-[21px] font-[450] leading-tight text-ink underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-none"
          >
            {qty > 1 ? `${qty} ${pluralOf(item).toLowerCase()}` : item.name}
          </Link>
          {each != null && <span className="pointer-events-none shrink-0 font-display text-[15px] font-semibold tabular-nums text-ink">{dollars(each * qty)}</span>}
        </div>
        <p className="pointer-events-none mt-1 text-[13.5px] leading-snug text-muted">{words}</p>
        {qty > 1 && each != null && <p className="pointer-events-none mt-0.5 text-[13px] text-muted">{dollars(each)} each</p>}
      </div>
      {remove}
    </li>
  );
}
