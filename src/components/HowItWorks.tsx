import { UPFRONT_MONTHS } from "@/data/plans";

const steps = [
  {
    title: "Sign up",
    desc: "Fill in the form below or message us on WhatsApp. Signing up is free.",
  },
  {
    title: "Pay and book",
    desc: `Pay your first ${UPFRONT_MONTHS} months of the plan. There is no installation fee. We agree an installation day with you.`,
  },
  {
    title: "Get connected",
    desc: "Our technicians run the fibre, set up the router and make sure you are online before they leave.",
  },
];

const HowItWorks = () => {
  return (
    <section id="how" className="px-4 py-16 md:px-8 md:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 max-w-2xl md:mb-14">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-secondary">How it works</p>
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Three steps to get online.</h2>
        </div>

        <ol className="grid gap-8 md:grid-cols-3 md:gap-10">
          {steps.map((s, i) => (
            <li key={s.title} className="border-t-2 border-secondary pt-6">
              <span className="mb-3 block text-sm font-bold text-primary">Step {i + 1}</span>
              <h3 className="mb-2 text-xl font-bold">{s.title}</h3>
              <p className="text-muted-foreground">{s.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default HowItWorks;
