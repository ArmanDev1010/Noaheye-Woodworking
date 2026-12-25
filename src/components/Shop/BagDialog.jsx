"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { HiArrowLeft, HiCheck, HiMinus, HiPlus } from "react-icons/hi2";
import { PiToteSimpleLight } from "react-icons/pi";
import { loadShop } from "@/components/Shop/catalog";
import PieceSketch from "@/components/Shop/PieceSketch";
import ShopButton from "@/components/Shop/ShopButton";
import Dialog from "@/components/UI/Dialog";
import PillButton from "@/components/UI/PillButton";
import { useStartDialog } from "@/context/StartContext";
import { phoneDisplay, phoneHref } from "@/data/business";
import { cabinetPath } from "@/lib/cabinets/catalog";
import { configFrom, priceOf as cabinetPrice, wordsOf } from "@/lib/cabinets/pricing";
import { bagCount, emptyBag, removeFromBag, setBagQty, useBag } from "@/lib/bag";
import { checkContact, checkZip, shapePhone } from "@/lib/fields";
import { QTY_MAX, SHOP_PATH, cardPhotos, dimsShort, dollars, itemPath, pickOf, pickWords, priceOf, sizeOf } from "@/lib/shop/fields";

// The shop's bag (12-23, the shop as a store: "feel like a e-commerce
// store"), from the navbar's bag and from "Add to bag" on a piece's page:
// a panel at the window's right (a sheet from the bottom on a phone). Each
// piece as it was picked, priced as the shop has it now (/api/shop), how
// many (more or fewer), and a way to take it out; the total, delivery
// included. "Send my order" asks the few things we need to call them
// (name, email, phone, the ZIP it goes to, anything else) and sends the
// whole bag as one order (app/api/request, kind "shop": the server prices
// it again from its own list); it goes in as a lead in the admin, and we
// call. Nothing is charged online. Sent, the bag empties and the order
// stays in view till they close it.

const INPUT =
  "mt-1 block w-full rounded-[12px] border bg-white px-4 py-2.5 text-[16px] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-muted/60 focus:border-bark focus:shadow-[0_0_0_3px_rgb(75_60_48/0.15)]";
const EMPTY = { name: "", phone: "", email: "", zip: "", notes: "", website: "" };

// each line with its piece and its price, as the shop has it now
function priced(lines, items) {
  return lines.map((l) => {
    const item = items?.find((i) => i.id === l.id) ?? null;
    if (!item) return { ...l, item: null };
    if (item.cabinet) {
      const pick = configFrom(item, new URLSearchParams(l.query));
      const each = cabinetPrice(item.table, pick)?.price ?? null;
      return { ...l, item, pick, each, total: each == null ? null : each * l.qty };
    }
    const pick = pickOf(item, new URLSearchParams(l.query));
    const each = priceOf(item, pick);
    return { ...l, item, pick, each, total: each == null ? null : each * l.qty };
  });
}

export default function BagDialog() {
  const { bag: state, closeBag } = useStartDialog();
  const open = state !== null;
  const lines = useBag();
  const uid = useId();
  const fid = (k) => `${uid}-${k}`;
  const labelId = fid("title");
  const [items, setItems] = useState(null);
  const [failed, setFailed] = useState(false);
  const [view, setView] = useState("bag"); // bag | details | sent
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState(null);
  const [sent, setSent] = useState(null);
  const form = useRef(null);

  // the shop's pieces, once it's opened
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

  // opened again: the bag (after an order sent, a new one starts clean)
  useEffect(() => {
    if (!open) return;
    setView("bag");
    setProblem(null);
    if (sent) {
      setSent(null);
      setValues((v) => ({ ...v, notes: "" }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, state?.at]);

  const list = priced(lines, items);
  const gone = list.filter((l) => !l.item);
  const total = list.reduce((n, l) => n + (l.total ?? 0), 0);
  const pieces = bagCount(lines);
  const ready = items && list.length > 0 && !gone.length && list.every((l) => l.total != null);

  const set = (k) => (e) => {
    const v = k === "phone" ? shapePhone(e.target.value) : e.target.value;
    setValues((x) => ({ ...x, [k]: v }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (sending || !ready) return;
    const errs = { ...checkContact(values), ...checkZip(values) };
    if (Object.values(errs).some(Boolean)) {
      setErrors(errs);
      const first = ["name", "email", "phone", "zip"].find((k) => errs[k]);
      form.current?.querySelector(`#${CSS.escape(fid(first))}`)?.focus();
      return;
    }
    setSending(true);
    setProblem(null);
    const order = list.map((l) => (l.item.cabinet ? { item: l.item.id, cabinet: true, query: l.query, qty: l.qty } : { item: l.item.id, size: l.pick.size, color: l.pick.color, choices: l.pick.choices, qty: l.qty }));
    try {
      const res = await fetch("/api/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "shop", lines: order, ...values }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.errors) setErrors(data.errors);
        setProblem(data.error ?? "We couldn't send it. Please try again, or call us.");
        return;
      }
      setSent({ name: values.name.trim().split(/\s+/)[0], phone: values.phone, city: data.city ?? null, total: data.total ?? total, list });
      setView("sent");
      emptyBag();
    } catch {
      setProblem("We couldn't reach the website. Check your connection and try again, or call us.");
    } finally {
      setSending(false);
    }
  };

  const err = (k) => errors[k];
  const field = (k, label, props = {}, className = "") => (
    <div className={className}>
      <label htmlFor={fid(k)} className="font-display text-[13px] font-semibold text-ink">
        {label}
      </label>
      <input
        id={fid(k)}
        name={k}
        value={values[k]}
        onChange={set(k)}
        aria-invalid={err(k) ? "true" : undefined}
        aria-describedby={err(k) ? `${fid(k)}-err` : undefined}
        className={`${INPUT} ${err(k) ? "border-error" : "border-line"}`}
        {...props}
      />
      {err(k) && (
        <p id={`${fid(k)}-err`} className="pointer-events-none mt-1.5 text-[13.5px] font-medium text-error">
          {err(k)}
        </p>
      )}
    </div>
  );

  const keepShopping = () => {
    closeBag();
  };

  return (
    <Dialog open={open} onClose={closeBag} labelId={labelId} size="side">
      {view === "sent" && sent ? (
        <div className="px-5 pb-7 pt-6 550:px-7 550:pt-7">
          <span aria-hidden="true" className="thanks-pop grid h-12 w-12 place-items-center rounded-full bg-bark text-oak">
            <HiCheck className="h-6 w-6" />
          </span>
          <h2 id={labelId} className="pointer-events-none mt-5 pr-10 font-title text-[30px] font-[450] leading-[1.1] tracking-[-0.01em] text-ink 550:text-[32px]">
            Your order is in, {sent.name}.
          </h2>
          <p className="pointer-events-none mt-3 text-pretty text-[16px] leading-relaxed text-muted">
            We&apos;ll call you at <span className="whitespace-nowrap font-semibold text-ink">{sent.phone}</span> to go over it and set the day we bring it
            {sent.city ? ` to ${sent.city}` : ""}. You pay nothing until we&apos;ve talked.
          </p>
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {sent.list.map((l) => (
              <Line key={l.key} line={l} still />
            ))}
          </ul>
          <Total total={sent.total} cabinets={sent.list.some((l) => l.item?.cabinet)} className="mt-4" />
          <div className="mt-7">
            <PillButton look="bark" onClick={closeBag}>
              Done
            </PillButton>
          </div>
        </div>
      ) : view === "details" && ready ? (
        <form ref={form} onSubmit={submit} noValidate className="flex flex-1 flex-col">
          <div className="px-5 pb-6 pt-5 550:px-7 550:pt-6">
            <button
              type="button"
              onClick={() => setView("bag")}
              className="inline-flex items-center gap-2 rounded-sm font-display text-[13px] font-semibold text-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak"
            >
              <HiArrowLeft className="h-4 w-4" aria-hidden="true" />
              Your bag
            </button>
            <h2 id={labelId} className="pointer-events-none mt-4 pr-12 font-title text-[30px] font-[450] leading-[1.1] tracking-[-0.01em] text-ink 550:text-[32px]">
              Where do we call you?
            </h2>
            <p className="pointer-events-none mt-2 text-pretty text-[15px] leading-relaxed text-muted">
              We call to go over your order and set the day we bring it. Nothing is charged now.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-3.5">
              {field("name", "Full name", { autoComplete: "name" }, "col-span-2")}
              {field("email", "Email", { type: "email", autoComplete: "email" }, "col-span-2")}
              {field("phone", "Phone", { type: "tel", inputMode: "tel", autoComplete: "tel-national", placeholder: "(747) 555-0123" })}
              {field("zip", "ZIP code", { autoComplete: "postal-code", inputMode: "numeric", placeholder: "91344", maxLength: 10 })}
              <div className="col-span-2">
                <label htmlFor={fid("notes")} className="flex items-baseline justify-between gap-2 font-display text-[13px] font-semibold text-ink">
                  Anything else?
                  <span className="font-sans text-[12.5px] font-normal text-muted">optional</span>
                </label>
                <textarea
                  id={fid("notes")}
                  name="notes"
                  rows={3}
                  value={values.notes}
                  onChange={set("notes")}
                  maxLength={2000}
                  placeholder="A paint color, a day that suits you, stairs to the room…"
                  className={`${INPUT} resize-none border-line`}
                />
              </div>
              {/* only bots fill this */}
              <input type="text" name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={set("website")} className="absolute -left-[9999px] h-px w-px opacity-0" aria-hidden="true" />
            </div>
            {problem && (
              <p role="alert" className="mt-4 rounded-[12px] bg-error/10 px-4 py-3 text-[14.5px] font-medium text-error">
                {problem}
              </p>
            )}
          </div>
          <Foot>
            <Total total={total} pieces={pieces} cabinets={list.some((l) => l.item?.cabinet)} />
            <PillButton look="bark" type="submit" disabled={sending} className="mt-4 w-full justify-center">
              {sending ? "Sending…" : "Send my order"}
            </PillButton>
            {phoneHref() && (
              <p className="pointer-events-none mt-3 text-center text-[13px] text-muted">
                Rather talk?{" "}
                <a href={phoneHref()} className="pointer-events-auto whitespace-nowrap font-semibold text-ink underline decoration-oak decoration-2 underline-offset-4 hover:text-bark">
                  Call {phoneDisplay()}
                </a>
              </p>
            )}
          </Foot>
        </form>
      ) : (
        <div className="flex flex-1 flex-col">
          <div className="px-5 pt-5 550:px-7 550:pt-6">
            <h2 id={labelId} className="pointer-events-none pr-12 font-title text-[30px] font-[450] leading-[1.1] tracking-[-0.01em] text-ink 550:text-[32px]">
              Your bag
              {pieces > 0 && <span className="ml-2 align-middle font-display text-[15px] font-semibold tabular-nums text-muted">{pieces}</span>}
            </h2>
            {state?.added && lines.some((l) => l.key === state.added) && (
              <p role="status" className="buy-flash pointer-events-none mt-2 inline-flex items-center gap-1.5 font-display text-[13.5px] font-semibold text-oak-deep">
                <HiCheck className="h-4 w-4" aria-hidden="true" />
                Added to your bag
              </p>
            )}
          </div>

          {lines.length === 0 ? (
            <div className="flex flex-1 flex-col items-center px-5 pb-10 pt-8 text-center 550:px-7 550:pt-12">
              <span className="pointer-events-none grid h-14 w-14 place-items-center rounded-full bg-stone text-ink">
                <PiToteSimpleLight className="h-7 w-7" aria-hidden="true" />
              </span>
              <p className="pointer-events-none mt-4 max-w-[24em] text-pretty text-[16px] leading-relaxed text-ink/80">Your bag is empty. Pick a piece in the shop, its size and its finish, and add it here.</p>
              <ShopButton href={SHOP_PATH} onClick={closeBag} className="mt-6 min-w-[220px]">
                See the shop
              </ShopButton>
            </div>
          ) : (
            <>
              <ul className="mt-4 divide-y divide-line border-t border-line px-5 550:px-7">
                {list.map((l) => (
                  <Line key={l.key} line={l} loading={!items} failed={failed} onClose={closeBag} fresh={l.key === state?.added} />
                ))}
              </ul>
              {gone.length > 0 && <p className="pointer-events-none px-5 pt-3 text-[13.5px] text-error 550:px-7">Take out what&apos;s no longer in the shop to send your order.</p>}
              <Foot>
                <Total total={items ? total : null} pieces={pieces} cabinets={list.some((l) => l.item?.cabinet)} />
                <PillButton look="bark" shine onClick={() => setView("details")} disabled={!ready} className="mt-4 w-full justify-center">
                  Send my order
                </PillButton>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <p className="pointer-events-none text-[13px] leading-snug text-muted">Nothing is charged online.</p>
                  <button
                    type="button"
                    onClick={keepShopping}
                    className="rounded-sm font-display text-[13px] font-semibold text-ink underline decoration-oak decoration-2 underline-offset-4 transition-colors hover:text-bark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak"
                  >
                    Keep shopping
                  </button>
                </div>
              </Foot>
            </>
          )}
        </div>
      )}
    </Dialog>
  );
}

// the foot of the panel: stays at the window's foot as the lines scroll
function Foot({ children }) {
  return <div className="sticky bottom-0 mt-auto border-t border-line bg-paper px-5 pb-[calc(16px+env(safe-area-inset-bottom))] pt-4 550:px-7 550:pb-6">{children}</div>;
}

// `cabinets`: a cabinet is priced without its delivery and installation, which
// we quote when we call (12-25): then it doesn't say they're included
function Total({ total, pieces = 0, cabinets = false, className = "" }) {
  return (
    <div className={`pointer-events-none ${className}`}>
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-display text-[14px] font-semibold text-ink">
          Total{pieces > 1 ? <span className="font-normal text-muted">, {pieces} pieces</span> : null}
        </p>
        <p className="font-display text-[22px] font-semibold tracking-[-0.01em] tabular-nums text-ink">{total == null ? "…" : dollars(total)}</p>
      </div>
      <p className="mt-0.5 text-[13px] text-muted">{cabinets ? "Delivery and installation quoted when we call" : "Delivered and set in place, included"}</p>
    </div>
  );
}

// a piece in the bag: its photo (or drawing), its name, what's picked, its
// price; how many and a way out (`still`: as sent, nothing to change)
function Line({ line, loading = false, failed = false, onClose, fresh = false, still = false }) {
  const { item, pick, qty, each, total } = line;
  if (!item) {
    return (
      <li className="flex items-center gap-4 py-4">
        <span className={`h-[84px] w-[84px] shrink-0 rounded-[4px] bg-studio ${loading && !failed ? "animate-pulse" : ""}`} />
        <p className="pointer-events-none flex-1 text-[14px] leading-snug text-muted">
          {loading ? (failed ? "This piece couldn't be loaded. Try again in a moment." : "") : "This piece isn't in the shop anymore."}
        </p>
        {!still && !loading && <Remove onClick={() => removeFromBag(line.key)} />}
      </li>
    );
  }
  const cabinet = Boolean(item.cabinet);
  const size = cabinet ? null : sizeOf(item, pick);
  const { cover } = cabinet ? { cover: { src: `/images/cabinets/${item.id}.jpg` } } : cardPhotos(item, pick.color);
  const href = `${cabinet ? cabinetPath(item) : itemPath(item)}?${line.query}${qty > 1 ? `&qty=${qty}` : ""}`;
  const words = cabinet ? wordsOf(pick) : [...pickWords(item, pick), size ? dimsShort(size) : null].filter(Boolean);
  return (
    <li className={`flex gap-4 py-4 ${fresh ? "bag-fresh" : ""}`}>
      <Link href={href} onClick={onClose} tabIndex={-1} aria-hidden="true" className="relative h-[84px] w-[84px] shrink-0 overflow-hidden rounded-[4px] bg-studio 550:h-[96px] 550:w-[96px]">
        {cover ? <Image src={cover.src} alt="" fill sizes="96px" className="object-cover" /> : <PieceSketch item={item} size={size} className="absolute inset-0" pad="inset-[14%]" />}
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          {still ? (
            <p className="pointer-events-none min-w-0 truncate font-title text-[19px] font-[450] leading-tight text-ink">{qty > 1 ? `${qty} × ${item.name}` : item.name}</p>
          ) : (
            <Link
              href={href}
              onClick={onClose}
              data-name={item.name}
              className="min-w-0 truncate font-title text-[19px] font-[450] leading-tight text-ink underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-none"
            >
              {item.name}
            </Link>
          )}
          {total != null && <span className="pointer-events-none shrink-0 font-display text-[15px] font-semibold tabular-nums text-ink">{dollars(total)}</span>}
        </div>
        <p className="pointer-events-none mt-1 text-[13px] leading-snug text-muted">{words.join(", ")}</p>
        {!still && (
          <div className="mt-2.5 flex items-center justify-between gap-3">
            <div className="inline-flex items-center rounded-full border border-line">
              <button
                type="button"
                aria-label={`One fewer ${item.name.toLowerCase()}`}
                disabled={qty <= 1}
                onClick={() => setBagQty(line.key, qty - 1)}
                className="grid h-8 w-8 place-items-center rounded-full text-ink transition-colors hover:bg-stone focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak disabled:text-ink/25 disabled:hover:bg-transparent"
              >
                <HiMinus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <span className="pointer-events-none w-7 text-center font-display text-[14px] font-semibold tabular-nums" aria-label={`${qty} in your bag`}>
                {qty}
              </span>
              <button
                type="button"
                aria-label={`One more ${item.name.toLowerCase()}`}
                disabled={qty >= QTY_MAX}
                onClick={() => setBagQty(line.key, qty + 1)}
                className="grid h-8 w-8 place-items-center rounded-full text-ink transition-colors hover:bg-stone focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak disabled:text-ink/25 disabled:hover:bg-transparent"
              >
                <HiPlus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
            {qty > 1 && each != null && <span className="pointer-events-none text-[12.5px] tabular-nums text-muted">{dollars(each)} each</span>}
            <button
              type="button"
              onClick={() => removeFromBag(line.key)}
              className="rounded-sm font-display text-[12.5px] font-semibold text-muted underline decoration-line decoration-2 underline-offset-4 transition-colors hover:text-ink hover:decoration-ink/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak"
            >
              Remove
            </button>
          </div>
        )}
      </div>
    </li>
  );
}

function Remove({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-sm font-display text-[12.5px] font-semibold text-muted underline decoration-line decoration-2 underline-offset-4 transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak"
    >
      Remove
    </button>
  );
}
