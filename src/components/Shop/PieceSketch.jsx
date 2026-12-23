import PieceDrawing from "@/components/Shop/PieceDrawing";
import { pickOf, sizeOf } from "@/lib/shop/fields";

// A piece with no photo yet (12-23: the shop's photos are Tigran's to add,
// and the sample ones leave at launch): its front drawn in fine lines on the
// shop's photo gray, where its photo would be, as a maker's sketch of it.
// `size` the size to draw (its own first), `pad` how much room it leaves
// round it (a card's frame, a page's larger one).

export default function PieceSketch({ item, size = null, pad = "inset-x-[15%] inset-y-[19%]", className = "" }) {
  const s = size ?? sizeOf(item, pickOf(item));
  const pos = /\babsolute\b/.test(className) ? "" : "relative";
  return (
    <div aria-hidden="true" className={`pointer-events-none bg-studio ${pos} ${className}`}>
      {s && item.drawing !== "none" && (
        <div className={`absolute ${pad}`}>
          <PieceDrawing model={item.drawing} sizes={item.sizes} size={s} bare className="h-full w-full" />
        </div>
      )}
    </div>
  );
}
