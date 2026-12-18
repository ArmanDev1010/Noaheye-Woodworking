import { Hanken_Grotesk, Montserrat, Newsreader } from "next/font/google";
import "./globals.css";
import PageTransition from "@/components/UI/PageTransition";
import StableViewport from "@/components/UI/StableViewport";
import { BUSINESS } from "@/data/business";
import { BASE_URL, LAUNCHED } from "@/lib/seo";

// Newsreader for the titles (12-18, the user: Montserrat's "looks very bad
// especially on mobile"; its italic for the hero's rolling room), Montserrat,
// the lettering of his logo, for labels and buttons; Hanken Grotesk for
// reading.
const montserrat = Montserrat({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700"], style: ["normal", "italic"], variable: "--font-montserrat", display: "swap" });
const newsreader = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--font-newsreader", display: "swap" });
const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken", display: "swap" });

export const metadata = {
  metadataBase: new URL(BASE_URL),
  title: { default: BUSINESS.name, template: `%s | ${BUSINESS.name}` },
  description: BUSINESS.description,
  robots: LAUNCHED ? { index: true, follow: true } : { index: false, follow: false },
};

export const viewport = {
  themeColor: "#ffffff",
};

// The page itself (fonts, styles, metadata) and the wall between pages
// (UI/PageTransition: here, so it stays up from the site to the 3D planner
// and back). The site's pages add the navbar and the project dialog
// (app/(site)/layout.js); the 3D planner (app/design) fills the screen
// without them.
export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${montserrat.variable} ${newsreader.variable} ${hanken.variable}`}>
      <head>
        {/* Safari on iPhone turns numbers that look like phone numbers into
            links before React loads, which breaks hydration (LeTara's lesson). */}
        <meta name="format-detection" content="telephone=no, email=no, address=no" />
      </head>
      <body>
        <StableViewport />
        {children}
        <PageTransition />
      </body>
    </html>
  );
}
