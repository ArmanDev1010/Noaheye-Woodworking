import Link from "next/link";
import { FaInstagram } from "react-icons/fa6";
import RequestButton from "@/components/Request/RequestButton";
import Wordmark from "@/components/UI/Wordmark";
import { BUSINESS, phoneDisplay, phoneHref } from "@/data/business";
import { NAV_LINKS } from "@/data/navigation";

// On sand, after the dark free measure section. The phone and email join
// the contact column once Tigran confirms them (data/business.js).
export default function Footer() {
  const phone = phoneDisplay();
  return (
    <footer className="border-t border-hair bg-sand text-ink">
      <div className="mx-auto grid max-w-[1240px] gap-12 px-4 py-16 700:grid-cols-2 700:px-8 1080:grid-cols-[1.4fr_1fr_1fr] 1080:py-20">
        <div>
          <Link href="/" className="inline-block rounded-md" aria-label={`${BUSINESS.name}, home`}>
            <Wordmark size={26} />
          </Link>
          <p className="pointer-events-none mt-5 max-w-[26em] text-[15px] leading-relaxed text-soft">{BUSINESS.description}</p>
        </div>

        <div>
          <p className="pointer-events-none font-cond text-[13px] font-semibold uppercase tracking-[0.24em] text-soft">Explore</p>
          <ul className="mt-4 grid gap-2.5">
            <li>
              <Link href="/design" className="text-[16px] font-medium hover:text-red">
                3D cabinet designer
              </Link>
            </li>
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="text-[16px] font-medium hover:text-red">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="pointer-events-none font-cond text-[13px] font-semibold uppercase tracking-[0.24em] text-soft">Get in touch</p>
          <ul className="mt-4 grid gap-2.5">
            {phone && (
              <li>
                <a href={phoneHref()} className="text-[16px] font-medium hover:text-red">
                  {phone}
                </a>
              </li>
            )}
            {BUSINESS.email && (
              <li>
                <a href={`mailto:${BUSINESS.email}`} className="text-[16px] font-medium hover:text-red">
                  {BUSINESS.email}
                </a>
              </li>
            )}
            <li>
              <a
                href={BUSINESS.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[16px] font-medium hover:text-red"
              >
                <FaInstagram className="h-[17px] w-[17px]" aria-hidden="true" />
                {BUSINESS.instagramHandle}
              </a>
            </li>
            <li className="mt-3">
              <RequestButton className="btn btn-sm btn-red" />
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-hair">
        <div className="mx-auto flex max-w-[1240px] flex-col items-center gap-2 px-4 py-6 text-center text-[13px] text-soft 700:flex-row 700:justify-between 700:px-8 700:text-left">
          <p className="pointer-events-none">
            © {new Date().getFullYear()} {BUSINESS.name}
          </p>
          <p className="pointer-events-none">Built by Arman Manukyan</p>
        </div>
      </div>
    </footer>
  );
}
