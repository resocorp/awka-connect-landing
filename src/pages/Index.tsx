import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Plans from "@/components/Plans";
import HowItWorks from "@/components/HowItWorks";
import Coverage from "@/components/Coverage";
import FAQ from "@/components/FAQ";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import StickyMobileCTA from "@/components/StickyMobileCTA";

/*
 * 2026-12 redesign (operator 12-03): one message per section, said once.
 * Dropped: the top promo banner and the orange "Connect Now & Save Big" section
 * (their two offers now live in the hero and the plan cards), the photo carousel,
 * the generic features grid, and the testimonials (none are real yet; bring a
 * section back when there are real customer quotes). No speeds until the operator
 * decides to publish them.
 */
const Index = () => {
  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <Navbar />
      <main>
        <Hero />
        <Plans />
        <HowItWorks />
        <Coverage />
        <FAQ />
        <Contact />
      </main>
      <Footer />
      <StickyMobileCTA />
    </div>
  );
};

export default Index;
