import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Menu, X, MessageCircle } from "lucide-react";
import { waLink } from "@/lib/attribution";

const links = [
  { label: "Plans", href: "/#plans" },
  { label: "How it works", href: "/#how" },
  { label: "Coverage", href: "/#coverage" },
  { label: "FAQ", href: "/#faq" },
  { label: "Careers", href: "/careers" },
];

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-white/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-white/85 md:px-8">
      <div className="mx-auto flex max-w-6xl items-center justify-between py-3">
        <a href="/" className="flex items-center gap-3" aria-label="PHSWEB home">
          <img src="/phsweb-logo.png" alt="PHSWEB" className="h-10 w-auto" />
          <span className="hidden text-sm font-semibold leading-tight text-secondary sm:block">
            PHSWEB
            <span className="block text-xs font-medium text-muted-foreground">Fibre internet, Awka</span>
          </span>
        </a>

        {/* Desktop */}
        <div className="hidden items-center gap-7 md:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-secondary"
            >
              {l.label}
            </a>
          ))}
          <a
            href={waLink("navbar")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-secondary hover:underline underline-offset-4"
          >
            <MessageCircle className="h-4 w-4" /> 0911 101 1000
          </a>
          <Button asChild>
            <a href="/#contact">Get connected</a>
          </Button>
        </div>

        {/* Mobile toggle */}
        <button
          className="md:hidden rounded-md p-2 text-secondary"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-border bg-white pb-4 md:hidden">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="block border-b border-border/60 py-3 text-base font-medium text-foreground"
              onClick={() => setMobileOpen(false)}
            >
              {l.label}
            </a>
          ))}
          <Button className="mt-4 w-full" size="lg" asChild>
            <a href="/#contact" onClick={() => setMobileOpen(false)}>
              Get connected
            </a>
          </Button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
