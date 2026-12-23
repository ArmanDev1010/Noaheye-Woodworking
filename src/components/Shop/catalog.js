// The shop's pieces as its pages show them (/api/shop: their photos, sizes,
// finishes and prices, all public), for what's priced away from a piece's
// page: the bag (Shop/BagDialog) and the saved pieces (Shop/SavedDialog).
// Fetched once a page; a failure is tried again on the next ask.

let catalog = null;

export function loadShop() {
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
