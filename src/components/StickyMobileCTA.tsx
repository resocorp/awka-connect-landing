import { MessageCircle, ArrowRight } from "lucide-react";
import { waLink } from "@/lib/attribution";

const StickyMobileCTA = () => {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-white/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] shadow-2xl backdrop-blur md:hidden">
      <div className="flex items-center gap-3">
        <a
          href="#contact"
          className="flex h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-base font-semibold text-primary-foreground"
        >
          Get connected <ArrowRight className="h-4 w-4" />
        </a>
        <a
          href={waLink("sticky")}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-12 items-center justify-center gap-2 rounded-lg border border-secondary px-4 text-base font-semibold text-secondary"
          aria-label="Chat on WhatsApp"
        >
          <MessageCircle className="h-5 w-5" /> WhatsApp
        </a>
      </div>
    </div>
  );
};

export default StickyMobileCTA;
