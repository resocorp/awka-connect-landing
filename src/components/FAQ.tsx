import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    q: "How much does it cost to start?",
    a: "There is no installation fee. You pay your first 2 months of the plan and we install: Home Plan ₦50,000, SME Plan ₦60,000, Power Plan ₦80,000. From the third month you pay the monthly price. Paying online adds a small payment fee.",
  },
  {
    q: "Who owns the router?",
    a: "The router stays PHSWEB property. We install it, maintain it, and replace it if it develops a fault on its own. If you stop renewing, we collect it 14 days after your plan ends.",
  },
  {
    q: "Is there a contract?",
    a: "No. You pay month by month and can stop at any time. There are no hidden charges.",
  },
  {
    q: "How long does installation take?",
    a: "Once your payment is confirmed, we usually install within a few days. The work itself takes a few hours.",
  },
  {
    q: "How do I pay?",
    a: "By bank transfer or online payment. Our team will guide you through it.",
  },
  {
    q: "How does the referral reward work?",
    a: "Refer a friend or family member. When they subscribe to any plan, we add 2 weeks of free internet to your plan. Ask them to give your name when they sign up, or refer them on WhatsApp.",
  },
  {
    q: "What if my connection has a problem?",
    a: "Message us on WhatsApp at 0911 101 1000, or call during the day. We reply to WhatsApp messages at any hour, and if a technician needs to visit, we book the visit with you. Our support team and technicians are based in Awka.",
  },
];

const FAQ = () => {
  return (
    <section id="faq" className="px-4 py-16 md:px-8 md:py-24">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-secondary">FAQ</p>
          <h2 className="mb-4 text-3xl font-bold tracking-tight md:text-4xl">Questions people ask us</h2>
          <p className="text-muted-foreground">
            Anything else? Call or WhatsApp{" "}
            <a href="tel:09111011000" className="font-semibold text-secondary underline underline-offset-4">
              0911 101 1000
            </a>
            .
          </p>
        </div>

        <Accordion type="single" collapsible className="w-full">
          {faqs.map((faq, i) => (
            <AccordionItem key={i} value={`item-${i}`}>
              <AccordionTrigger className="text-left text-base font-semibold hover:no-underline">
                {faq.q}
              </AccordionTrigger>
              <AccordionContent className="text-base text-muted-foreground">
                {faq.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
};

export default FAQ;
