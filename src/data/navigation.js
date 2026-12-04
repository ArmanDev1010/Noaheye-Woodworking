// The navbar's links (the user, 12-04 round 3: "Home", "Services",
// "Projects", "Service Areas"). Services and Service Areas open panels
// (components/Navbar). The projects page isn't built yet: its link lands
// on the "being built" page (app/not-found.js) until it is.
export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Services", menu: "services" },
  { label: "Projects", href: "/projects" },
  { label: "Service Areas", menu: "areas" },
];
