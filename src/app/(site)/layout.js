import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import StartDialog from "@/components/Start/StartDialog";
import CallBar from "@/components/UI/CallBar";
import { StartProvider } from "@/context/StartContext";
import { JsonLd, buildBusinessSchema } from "@/lib/seo";

// Every page of the site: the navbar, the footer (12-11, with the
// homepage's sections; there was none since round 3), the "Start your
// project" dialog (mounted once, here; the shop's form for a piece of
// their own is in it too). On a phone, the hero's button and
// the phone at the window's foot once the hero has gone (UI/CallBar).
export default function SiteLayout({ children }) {
  return (
    <StartProvider>
      <Navbar />
      <main>{children}</main>
      <Footer />
      <StartDialog />
      <CallBar />
      <JsonLd data={buildBusinessSchema()} />
    </StartProvider>
  );
}
