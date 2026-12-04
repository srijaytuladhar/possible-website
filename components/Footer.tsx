import Link from "next/link";
import SocialLinks from "@/components/SocialLinks";

export default function Footer() {
  return (
    <footer className="w-full mt-auto flex flex-col bg-[#3A023B] text-white">
      {/* Top Section: Description & Columns */}
      <div className="w-full py-12 md:py-16 px-6 sm:px-8">
        <div className="mx-auto max-w-7xl grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12">
          
          {/* Column 1: Description & Socials */}
          <div className="md:col-span-6 lg:col-span-6 flex flex-col gap-5">
            <div className="flex items-center gap-1.5">
              <span className="text-[28px] font-normal tracking-tight text-white font-equip leading-none">
                possible
              </span>
              <svg viewBox="0 0 110 110" className="w-6 h-6 shrink-0 -mt-2" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M 10,40 H 70 V 100 H 40 V 70 H 10 Z" fill="#ED2E84" />
                <path d="M 40,10 H 70 V 40 H 100 V 70 H 40 Z" fill="#00BBE2" />
                <rect x="40" y="40" width="30" height="30" fill="#782888" />
              </svg>
            </div>
            <p className="text-[14px] leading-relaxed text-white/80 font-light text-justify max-w-xl">
              Possible is a collaboration between two independent organizations: Sambhav (Possible), a Nepal-based non-governmental organization, and Possible, a U.S.-based nonprofit. While we operate independently, we maintain a mutually interdependent partnership with a shared mission to advance health innovation in Nepal.
            </p>
            
            {/* Social Icons */}
            <SocialLinks />
          </div>

          {/* Column 2: Organization Links */}
          <div className="md:col-span-3 lg:col-span-3 md:pl-8 flex flex-col gap-4">
            <h3 className="text-[16px] font-bold tracking-wider uppercase font-equip text-white">
              ORGANIZATION
            </h3>
            <ul className="flex flex-col gap-2.5">
              <li>
                <Link href="/get-involved/our-team" className="text-[15px] text-white/85 hover:text-white transition-colors font-light">
                  About
                </Link>
              </li>
              <li>
                <Link href="/solutions/scale" className="text-[15px] text-white/85 hover:text-white transition-colors font-light">
                  Solutions
                </Link>
              </li>
              <li>
                <Link href="/contact-us" className="text-[15px] text-white/85 hover:text-white transition-colors font-light">
                  Contact
                </Link>
              </li>
            </ul>
          </div>
          
          {/* Column 3: Accountability Links */}
          <div className="md:col-span-3 lg:col-span-3 flex flex-col gap-4">
            <h3 className="text-[16px] font-bold tracking-wider uppercase font-equip text-white">
              ACCOUNTABILITY
            </h3>
            <ul className="flex flex-col gap-2.5">
              <li>
                <Link href="/publications/financials?tab=reports" className="text-[15px] text-white/85 hover:text-white transition-colors font-light">
                  Financials
                </Link>
              </li>
              <li>
                <Link href="/publications/financials?tab=disclosures" className="text-[15px] text-white/85 hover:text-white transition-colors font-light">
                  Conflict of Interest (COI)
                </Link>
              </li>
            </ul>
          </div>

        </div>
      </div>
      
      {/* Bottom Bar: Policies & Copyright */}
      <div className="w-full bg-[#4A0C4E] py-6 px-6 sm:px-8 border-t border-white/10">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row justify-between items-center gap-4 text-[14px]">
          <div className="flex flex-wrap gap-x-8 gap-y-2">
            <Link href="/privacy-policy" className="text-white/85 hover:text-white transition-colors font-light">
              Privacy Policy
            </Link>
            <Link href="/terms-of-use" className="text-white/85 hover:text-white transition-colors font-light">
              Terms of use
            </Link>
            <Link href="/sitemap" className="text-white/85 hover:text-white transition-colors font-light">
              Site Map
            </Link>
          </div>
          <div className="text-white/85 font-light">
            © Possible
          </div>
        </div>
      </div>
    </footer>
  );
}
