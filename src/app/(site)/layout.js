import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MobileBar from "@/components/MobileBar";
import RequestDialog from "@/components/Request/RequestDialog";
import { RequestProvider } from "@/context/RequestContext";
import { JsonLd, buildBusinessSchema } from "@/lib/seo";

// Every page of the site: the navbar, the footer, the phone's bottom bar
// and the free measure dialog (mounted once, here).
export default function SiteLayout({ children }) {
  return (
    <RequestProvider>
      <Navbar />
      <main>{children}</main>
      <Footer />
      <MobileBar />
      <RequestDialog />
      <JsonLd data={buildBusinessSchema()} />
    </RequestProvider>
  );
}
