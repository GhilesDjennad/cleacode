import { ContactSection } from "@/components/sections/ContactSection";
import { WhyChooseUs } from "@/components/sections/WhyChooseUs";
import { Testimonials } from "@/components/sections/Testimonials";
import { ProAccess } from "@/components/sections/ProAccess";
import { Engagements } from "@/components/sections/Engagements";
import { NewsBanner } from "@/components/sections/NewsBanner";

export default function Home() {
  return (
    <main>
      <NewsBanner />
      <Engagements />
      <ProAccess />
      <ContactSection />
      <WhyChooseUs />
      <Testimonials />
    </main>
  );
}
