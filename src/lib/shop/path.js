// The shop's address (the user's review, point 4: rank for "custom furniture
// in los angeles", as the room pages are named for their searches:
// /custom-kitchen-cabinets-los-angeles). /shop and /shop/<piece> redirect
// here (next.config.mjs). Light: the navbar and the footer take it alone.
export const SHOP_PATH = "/custom-furniture-los-angeles";
export const itemPath = (item) => `${SHOP_PATH}/${item.slug}`;
