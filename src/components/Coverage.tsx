import { Button } from "@/components/ui/button";
import { MapPin, MessageCircle, Gift } from "lucide-react";
import { waLink, WHATSAPP_NUMBER } from "@/lib/attribution";

const areas = ["Awka", "Amawbia", "Okpuno"];

const checkStreet = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "Hi PHSWEB, is my street covered? My address is: ",
)}`;

const Coverage = () => {
  return (
    <section id="coverage" className="bg-muted px-4 py-16 md:px-8 md:py-24">
      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-2xl bg-secondary p-8 text-secondary-foreground md:p-10">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-white/80">Coverage</p>
          <h2 className="mb-4 text-3xl font-bold tracking-tight md:text-4xl">Where we connect</h2>
          <p className="mb-6 max-w-lg text-white/90">
            Our fibre network covers these areas and the streets around them, and it keeps growing. Send us your
            address and we will tell you if we can reach you.
          </p>
          <ul className="mb-8 flex flex-wrap gap-2">
            {areas.map((a) => (
              <li
                key={a}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold"
              >
                <MapPin className="h-4 w-4" /> {a}
              </li>
            ))}
            <li className="inline-flex items-center rounded-full border border-white/30 px-4 py-2 text-sm">
              and nearby areas
            </li>
          </ul>
          <Button size="lg" className="bg-white font-semibold text-secondary hover:bg-white/90" asChild>
            <a href={checkStreet} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="h-5 w-5" /> Check my street on WhatsApp
            </a>
          </Button>
        </div>

        <div className="flex flex-col rounded-2xl border border-border bg-card p-8 md:p-10">
          <span className="mb-5 flex h-11 w-11 items-center justify-center rounded-lg bg-accent text-secondary">
            <Gift className="h-5 w-5" />
          </span>
          <h2 className="mb-3 text-2xl font-bold tracking-tight">Refer a friend, get 2 weeks free</h2>
          <p className="mb-6 flex-1 text-muted-foreground">
            When someone you refer subscribes, we add 2 weeks of free internet to your plan. Ask them to give your
            name when they sign up.
          </p>
          <Button size="lg" variant="outline" className="font-semibold" asChild>
            <a href={waLink("referral")} target="_blank" rel="noopener noreferrer">
              Refer on WhatsApp
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default Coverage;
