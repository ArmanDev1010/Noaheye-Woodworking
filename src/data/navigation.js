// The navbar's links (the user, 12-04 round 3: "Home", "Services",
// "Projects", "Service Areas"; 12-06: "Remove the Service Areas from the
// navbar"). Services opens a panel (components/Navbar). Projects since
// 12-10 (app/(site)/projects). Shop since 12-22 (app/(site)/shop: Tigran's
// point 6, set-size pieces with their prices; at /custom-furniture-los-angeles
// since the user's review, point 4).
import { SHOP_PATH } from "@/lib/shop/path";

// The navbar shows its own "Get my free quote" from this width (Navbar:
// max-[600px]:hidden); under it the call bar at a phone's foot takes its
// place once the hero has gone (UI/CallBar). Keep the two the same.
export const QUOTE_FROM = 600;

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Services", menu: "services" },
  { label: "Projects", href: "/projects" },
  { label: "Shop", href: SHOP_PATH },
];
