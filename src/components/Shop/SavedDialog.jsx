"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { HiOutlineHeart } from "react-icons/hi2";
import { loadShop } from "@/components/Shop/catalog";
import PieceSketch from "@/components/Shop/PieceSketch";
import ShopButton from "@/components/Shop/ShopButton";
import Dialog from "@/components/UI/Dialog";
import { useStartDialog } from "@/context/StartContext";
import { addToBag, lineKey, picksQuery } from "@/lib/bag";
import { cabinetPath } from "@/lib/cabinets/catalog";
import { configFrom, priceOf as cabinetPrice, wordsOf } from "@/lib/cabinets/pricing";
import { unsave, useSaved } from "@/lib/saved";
import { QTY_MAX, SHOP_PATH, cardPhotos, dimsShort, dollars, itemPath, pickOf, pickWords, priceOf, sizeOf } from "@/lib/shop/fields";

// The wish list (lib/saved; "Saved for later" until 12-23), from the
// navbar's heart: since
// 12-23 a panel at the window's right as the bag is (a sheet from the
// bottom on a phone). Each as it was picked, its photo, its words and its
// price as the shop has it now (/api/shop), a way back to its page with
// those picks, "Add to bag" (Shop/BagDialog opens with it) and a way to
// let it go. A piece no longer in the shop says so.

export default function SavedDialog({ open, onClose }) {
  const labelId = useId();
  const saved = useSaved();
  const { openBag } = useStartDialog();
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

  const toBag = (item, query) => {
    const q = new URLSearchParams(query);
    const qty = Math.min(QTY_MAX, Math.max(1, Number(q.get("qty")) || 1));
    const r = addToBag(item.id, query, qty);
    if (!r.full) openBag(lineKey(item.id, picksQuery(query)));
  };

  return (
    <Dialog open={open} onClose={onClose} labelId={labelId} size="side">
      <div className="flex flex-1 flex-col px-5 pb-7 pt-5 550:px-7 550:pt-6">
        <h2 id={labelId} className="pointer-events-none pr-12 font-title text-[30px] font-[450] leading-[1.1] tracking-[-0.01em] text-ink 550:text-[32px]">
          Your wish list
          {saved.length > 0 && <span className="ml-2 align-middle font-display text-[15px] font-semibold tabular-nums text-muted">{saved.length}</span>}
        </h2>
        {saved.length > 0 ? (
          <>
            <p className="pointer-events-none mt-2 text-[14.5px] leading-relaxed text-muted">Kept on this device, each as you picked it.</p>
            <ul className="mt-5 divide-y divide-line border-y border-line">
              {saved.map((s) => (
                <Row key={s.id} entry={s} items={items} failed={failed} onClose={onClose} onBag={toBag} />
              ))}
            </ul>
            <Link
              href={SHOP_PATH}
              onClick={onClose}
              className="mt-5 self-start font-display text-[13.5px] font-semibold text-ink underline decoration-oak decoration-2 underline-offset-[5px] transition-colors hover:text-bark"
            >
              See the whole shop
            </Link>
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center pb-10 pt-8 text-center 550:pt-12">
            <span className="pointer-events-none grid h-14 w-14 place-items-center rounded-full bg-stone text-[#b5492c]">
              <HiOutlineHeart className="h-7 w-7" aria-hidden="true" />
            </span>
            <p className="pointer-events-none mt-4 max-w-[24em] text-pretty text-[16px] leading-relaxed text-ink/80">
              Nothing in it yet. Tap the heart on a piece in the shop, or &ldquo;Add to wish list&rdquo; on its page, to keep it here in the size and finish you picked.
            </p>
            <ShopButton href={SHOP_PATH} onClick={onClose} className="mt-6 min-w-[220px]">
              See the shop
            </ShopButton>
          </div>
        )}
      </div>
    </Dialog>
  );
}

function Row({ entry, items, failed, onClose, onBag }) {
  const item = items?.find((i) => i.id === entry.id);
  const remove = (
    <button
      type="button"
      onClick={() => unsave(entry.id)}
      aria-label={item ? `Take the ${item.name.toLowerCase()} off your wish list` : "Take it off your wish list"}
      className="rounded-sm font-display text-[12.5px] font-semibold text-muted underline decoration-line decoration-2 underline-offset-4 transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak"
    >
      Remove
    </button>
  );

  // the shop still loading (or out of reach), or the piece gone
  if (!item) {
    return (
      <li className="flex items-center gap-4 py-4">
        <span className={`h-[84px] w-[84px] shrink-0 rounded-[4px] bg-studio ${!items && !failed ? "animate-pulse" : ""}`} />
        <span className="pointer-events-none flex-1 text-[14px] leading-snug text-muted">
          {!items ? (failed ? "This piece couldn't be loaded. Try again in a moment." : "") : "This piece isn't in the shop anymore."}
        </span>
        {items && remove}
      </li>
    );
  }

  const q = new URLSearchParams(entry.query);
  const cabinet = Boolean(item.cabinet);
  const pick = cabinet ? configFrom(item, q) : pickOf(item, q);
  const qty = Math.min(QTY_MAX, Math.max(1, Number(q.get("qty")) || 1));
  const each = cabinet ? (cabinetPrice(item.table, pick)?.price ?? null) : priceOf(item, pick);
  const size = cabinet ? null : sizeOf(item, pick);
  const { cover } = cabinet ? { cover: { src: `/images/cabinets/${item.id}.jpg` } } : cardPhotos(item, pick.color);
  const href = `${cabinet ? cabinetPath(item) : itemPath(item)}?${entry.query}`;
  const words = (cabinet ? wordsOf(pick) : [...pickWords(item, pick), size ? dimsShort(size) : null].filter(Boolean)).join(", ");
  return (
    <li className="flex gap-4 py-4">
      <Link href={href} onClick={onClose} tabIndex={-1} aria-hidden="true" className="relative h-[84px] w-[84px] shrink-0 overflow-hidden rounded-[4px] bg-studio 550:h-[96px] 550:w-[96px]">
        {cover ? <Image src={cover.src} alt="" fill sizes="96px" className="object-cover" /> : <PieceSketch item={item} size={size} className="absolute inset-0" pad="inset-[14%]" />}
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <Link
            href={href}
            onClick={onClose}
            data-name={item.name}
            className="min-w-0 truncate font-title text-[19px] font-[450] leading-tight text-ink underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-none"
          >
            {qty > 1 ? `${qty} × ${item.name}` : item.name}
          </Link>
          {each != null && <span className="pointer-events-none shrink-0 font-display text-[15px] font-semibold tabular-nums text-ink">{dollars(each * qty)}</span>}
        </div>
        <p className="pointer-events-none mt-1 text-[13px] leading-snug text-muted">{words}</p>
        <div className="mt-2.5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onBag(item, entry.query)}
            disabled={each == null}
            aria-haspopup="dialog"
            className="rounded-full border border-ink/25 px-3.5 py-1.5 font-display text-[12.5px] font-semibold text-ink transition-colors hover:border-bark hover:bg-bark hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak disabled:opacity-40"
          >
            Add to bag
          </button>
          {remove}
        </div>
      </div>
    </li>
  );
}
