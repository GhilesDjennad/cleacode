import { ContactSection } from "@/components/sections/home/ContactSection";
import { WhyChooseUs } from "@/components/sections/home/WhyChooseUs";
import { Testimonials } from "@/components/sections/home/Testimonials";
import { ProAccess } from "@/components/sections/home/ProAccess";
import { Engagements } from "@/components/sections/home/Engagements";
import { Hero } from "@/components/sections/home/Hero";
import { Services } from "@/components/sections/home/Services";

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
