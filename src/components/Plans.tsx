import { Button } from "@/components/ui/button";
import { Check, Building2, ArrowRight } from "lucide-react";
import { PLANS, UPFRONT_MONTHS, naira } from "@/data/plans";

const fixed = PLANS.filter((p) => p.monthlyNaira);
const custom = PLANS.filter((p) => !p.monthlyNaira);

const Plans = () => {
  return (
    <section id="plans" className="bg-muted px-4 py-16 md:px-8 md:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 max-w-2xl md:mb-14">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-secondary">Plans</p>
          <h2 className="mb-4 text-3xl font-bold tracking-tight md:text-4xl">One monthly price. Nothing hidden.</h2>
          <p className="text-lg text-muted-foreground">
            There is no installation fee. To start, you pay your first {UPFRONT_MONTHS} months of the plan and we
            install. From month {UPFRONT_MONTHS + 1}, you pay the monthly price.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {fixed.map((plan) => (
            <div
              key={plan.name}
              className={`relative flex flex-col rounded-2xl bg-card p-7 ${
                plan.popular ? "border-2 border-secondary shadow-xl" : "border border-border shadow-sm"
              }`}
            >
              {plan.popular && (
                <span className="absolute -top-3 left-7 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
                  Most popular
                </span>
              )}
              <h3 className="text-xl font-bold">{plan.name}</h3>
              <p className="mb-6 text-sm text-muted-foreground">{plan.description}</p>

              <p className="flex items-baseline gap-1">
                <span className="text-4xl font-extrabold tracking-tight text-secondary">{plan.price}</span>
                <span className="text-muted-foreground">{plan.period}</span>
              </p>
              <p className="mb-6 mt-2 rounded-lg bg-accent px-3 py-2 text-sm text-foreground">
                To start: <strong>{naira((plan.monthlyNaira as number) * UPFRONT_MONTHS)}</strong>
                <span className="text-muted-foreground"> (first {UPFRONT_MONTHS} months)</span>
              </p>

              <ul className="mb-8 flex-1 space-y-3">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <Button
                size="lg"
                className="w-full font-semibold"
                variant={plan.popular ? "default" : "outline"}
                asChild
              >
                <a href={plan.ctaHref}>{plan.cta}</a>
              </Button>
            </div>
          ))}
        </div>

        {custom.map((plan) => (
          <div
            key={plan.name}
            className="mt-6 flex flex-col gap-5 rounded-2xl border border-border bg-card p-7 md:flex-row md:items-center md:justify-between"
          >
            <div className="flex gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-accent text-secondary">
                <Building2 className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-lg font-bold">{plan.name}</h3>
                <p className="text-sm text-muted-foreground">
                  {plan.description}, with a static IP, a service agreement and a dedicated account manager. Priced for your site.
                </p>
              </div>
            </div>
            <Button size="lg" variant="outline" className="shrink-0 font-semibold" asChild>
              <a href={plan.ctaHref}>
                Talk to us <ArrowRight className="h-4 w-4" />
              </a>
            </Button>
          </div>
        ))}

        <p className="mt-8 text-sm text-muted-foreground">
          The router stays PHSWEB property and we maintain it. If a plan is not renewed, we collect the router 14 days
          after it ends.
        </p>
      </div>
    </section>
  );
};

export default Plans;
