import { ContactSection } from "@/components/sections/ContactSection";
import { WhyChooseUs } from "@/components/sections/WhyChooseUs";
import { Testimonials } from "@/components/sections/Testimonials";
import { ProAccess } from "@/components/sections/ProAccess";
import { Engagements } from "@/components/sections/Engagements";
import { Hero } from "@/components/sections/Hero";
import { Services } from "@/components/sections/Services";

export default function Home() {
  return (
    <main>
      <Hero />
      <Services />
      <Engagements />
      <ProAccess />
      <WhyChooseUs />
      <Testimonials />
      <ContactSection />
    </main>
  );
}
