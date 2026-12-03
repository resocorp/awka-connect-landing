import { Button } from "@/components/ui/button";
import { MessageCircle, ArrowRight, Check, Cable, Router, MapPin, Headphones } from "lucide-react";
import { waLink } from "@/lib/attribution";
import { UPFRONT_MONTHS } from "@/data/plans";

const included = [
  { icon: Cable, title: "Fibre to your building", desc: "We run fibre cable to your home or office." },
  { icon: Router, title: "Router supplied and maintained", desc: "We install it, look after it and replace it if it develops a fault." },
  { icon: MapPin, title: "Local team in Awka", desc: "Our office and technicians are here in town." },
  { icon: Headphones, title: "Help on WhatsApp", desc: "Message 0911 101 1000 at any hour and we reply. Repair visits are made during the day." },
];

/** Thin fibre strands drawn behind the hero. Decorative only. */
const Strands = () => (
  <svg
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 h-full w-full [mask-image:linear-gradient(to_right,transparent_40%,black_75%)]"
    viewBox="0 0 1200 640"
    preserveAspectRatio="xMidYMid slice"
    fill="none"
  >
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <path
        key={i}
        d={`M-50 ${520 - i * 34} C 300 ${520 - i * 34}, 520 ${200 + i * 18}, 1250 ${120 + i * 30}`}
        stroke="white"
        strokeOpacity={0.05 + i * 0.012}
        strokeWidth="1.5"
      />
    ))}
    <path d="M-50 452 C 300 452, 520 236, 1250 180" stroke="hsl(6 69% 55%)" strokeOpacity="0.55" strokeWidth="2" />
  </svg>
);

const Hero = () => {
  return (
    <section className="relative overflow-hidden bg-ink px-4 text-ink-foreground md:px-8">
      <Strands />
      <div className="relative mx-auto grid max-w-6xl items-center gap-10 py-14 md:py-24 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <div>
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white/90">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            Fibre broadband in Awka, Anambra
          </p>

          <h1 className="mb-5 text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
            Fibre internet for your home or business.
          </h1>

          <p className="mb-8 max-w-xl text-lg leading-relaxed text-white/85">
            No installation fee and no contract. Pay your first {UPFRONT_MONTHS} months of the plan, and our
            team installs your fibre and router.
          </p>

          <div className="mb-8 flex flex-col gap-3 sm:flex-row">
            <Button size="lg" className="h-12 px-7 text-base font-semibold" asChild>
              <a href="#contact">
                Get connected <ArrowRight className="h-4 w-4" />
              </a>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-12 border-white/40 bg-transparent px-7 text-base font-semibold text-white hover:bg-white hover:text-ink"
              asChild
            >
              <a href={waLink("hero")} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="h-5 w-5" /> Chat on WhatsApp
              </a>
            </Button>
          </div>

          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/85">
            {["Free sign-up", "No installation fee", "No contract"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <Check className="h-4 w-4 text-white" /> {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl bg-white p-6 text-foreground shadow-2xl md:p-8">
          <p className="mb-5 text-sm font-semibold uppercase tracking-wider text-secondary">What you get</p>
          <ul className="space-y-5">
            {included.map((item) => (
              <li key={item.title} className="flex gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent text-secondary">
                  <item.icon className="h-5 w-5" />
                </span>
                <span>
                  <span className="block font-semibold">{item.title}</span>
                  <span className="block text-sm text-muted-foreground">{item.desc}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default Hero;
