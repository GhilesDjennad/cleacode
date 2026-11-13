import { CarteContact } from "./CarteContact";
import { ContactInfo } from "./ContactInfo";

export function ContactSection() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-titre"
      className="scroll-mt-10 md:scroll-mt-18"
    >
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16 lg:px-8">
        <div>
          <h2
            id="contact-titre"
            className="text-2xl font-bold text-balance sm:text-3xl"
          >
            Nous contacter
          </h2>
          <div className="mt-6">
            <ContactInfo />
          </div>
        </div>
        <CarteContact />
      </div>
    </section>
  );
}
