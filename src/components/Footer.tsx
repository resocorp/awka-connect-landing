import { waLink } from "@/lib/attribution";

const Footer = () => {
  return (
    <footer className="bg-ink px-4 py-12 text-ink-foreground md:px-8 md:py-16">
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[1.5fr_1fr_1.3fr]">
        <div>
          <span className="mb-4 inline-block rounded-lg bg-white p-2">
            <img src="/phsweb-logo.png" alt="PHSWEB" className="h-10 w-auto" />
          </span>
          <p className="max-w-sm text-sm text-white/75">
            Fibre internet for homes and businesses in Awka and the surrounding areas.
          </p>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-semibold">Pages</h4>
          <ul className="space-y-2.5 text-sm text-white/75">
            <li><a href="/#plans" className="hover:text-white">Plans</a></li>
            <li><a href="/#how" className="hover:text-white">How it works</a></li>
            <li><a href="/#coverage" className="hover:text-white">Coverage</a></li>
            <li><a href="/#faq" className="hover:text-white">FAQ</a></li>
            <li><a href="/careers" className="hover:text-white">Careers</a></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-semibold">Contact</h4>
          <ul className="space-y-2.5 text-sm text-white/75">
            <li><a href="tel:09111011000" className="hover:text-white">Phone: 0911 101 1000</a></li>
            <li>
              <a href={waLink("footer")} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                WhatsApp: 0911 101 1000
              </a>
            </li>
            <li><a href="mailto:hello@phsweb.ng" className="hover:text-white">hello@phsweb.ng</a></li>
            <li>2nd floor, Grace And Faith House, Onitsha-Enugu Expressway, Awka 420212</li>
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-10 max-w-6xl border-t border-white/15 pt-6 text-xs text-white/60">
        &copy; {new Date().getFullYear()} PHSWEB Limited, RC 1886202. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;
