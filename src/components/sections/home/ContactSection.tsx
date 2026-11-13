import { Bande } from "@/components/commun/Bande";
import { CarteContact } from "./CarteContact";
import { ContactInfo } from "./ContactInfo";

export function ContactSection() {
  return (
    <Bande
      fond="page"
      id="contact"
      titreId="contact-titre"
      className="grid gap-8 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16"
    >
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
    </Bande>
  );
}
