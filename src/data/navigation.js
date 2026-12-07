// The navbar's links (the user, 12-04 round 3: "Home", "Services",
// "Projects", "Service Areas"; 12-06: "Remove the Service Areas from the
// navbar"). Services opens a panel (components/Navbar). The projects page
// isn't built yet: its link lands on the "being built" page
// (app/not-found.js) until it is.
export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Services", menu: "services" },
  { label: "Projects", href: "/projects" },
];
