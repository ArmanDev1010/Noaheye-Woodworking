import { notFound } from "next/navigation";
import StillClient from "./StillClient";

// A bare picture of a cabinet, for making its still photos (card, share image)
// and for checking the 3D against a reference. Only while developing
// (the dev server); a deployed site answers 404.
export const metadata = { robots: { index: false, follow: false } };

export default async function Page({ searchParams }) {
  if (process.env.NODE_ENV === "production") notFound();
  const q = await searchParams;
  return <StillClient q={q} />;
}
