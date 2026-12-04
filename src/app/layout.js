import { Barlow, Barlow_Condensed, Montserrat } from "next/font/google";
import "./globals.css";
import StableViewport from "@/components/UI/StableViewport";
import { BUSINESS } from "@/data/business";
import { BASE_URL, LAUNCHED } from "@/lib/seo";

// Tigran's designer's own faces, so the site and the tool are one thing.
const montserrat = Montserrat({ subsets: ["latin"], weight: ["700", "800"], variable: "--font-montserrat", display: "swap" });
const barlow = Barlow({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-barlow", display: "swap" });
const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

export const metadata = {
  metadataBase: new URL(BASE_URL),
  title: { default: BUSINESS.name, template: `%s | ${BUSINESS.name}` },
  description: BUSINESS.description,
  robots: LAUNCHED ? { index: true, follow: true } : { index: false, follow: false },
};

export const viewport = {
  themeColor: "#0e0e0e",
};

// The page itself (fonts, styles, metadata). The site's pages add the
// navbar, footer and dialogs (app/(site)/layout.js); the designer
// (app/design) fills the screen without them.
export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`no-js ${montserrat.variable} ${barlow.variable} ${barlowCondensed.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Safari on iPhone turns numbers that look like phone numbers into
            links before React loads, which breaks hydration (LeTara's lesson). */}
        <meta name="format-detection" content="telephone=no, email=no, address=no" />
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.remove('no-js')" }} />
      </head>
      <body>
        <StableViewport />
        {children}
      </body>
    </html>
  );
}
