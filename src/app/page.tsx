import { ContactSection } from "@/components/sections/ContactSection";
import { WhyChooseUs } from "@/components/sections/WhyChooseUs";
import { Testimonials } from "@/components/sections/Testimonials";

export default function Home() {
  return (
    <main>
      <ContactSection />
      <WhyChooseUs />
      <Testimonials />
    </main>
  );
}
