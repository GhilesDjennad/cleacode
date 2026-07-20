import { ContactSection } from "@/components/sections/ContactSection";
import { WhyChooseUs } from "@/components/sections/WhyChooseUs";
import { Testimonials } from "@/components/sections/Testimonials";
import { ProAccess } from "@/components/sections/ProAccess";

export default function Home() {
  return (
    <main>
      <ProAccess />
      <ContactSection />
      <WhyChooseUs />
      <Testimonials />
    </main>
  );
}
