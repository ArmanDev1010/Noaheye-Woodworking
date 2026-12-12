import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import StartDialog from "@/components/Start/StartDialog";
import { StartProvider } from "@/context/StartContext";
import { JsonLd, buildBusinessSchema } from "@/lib/seo";

// Every page of the site: the navbar, the footer (12-11, with the
// homepage's sections; there was none since round 3) and the "Start your
// project" dialog (mounted once, here).
export default function SiteLayout({ children }) {
  return (
    <StartProvider>
      <Navbar />
      <main>{children}</main>
      <Footer />
      <StartDialog />
      <JsonLd data={buildBusinessSchema()} />
    </StartProvider>
  );
}
