import { Bande } from "@/components/commun/Bande";
import { CarteContact } from "./CarteContact";
import { ContactInfo } from "./ContactInfo";

// Cible du lien « Contact » de l'en-tête (/#contact).
export function ContactSection() {
  return (
    <Bande fond="page" id="contact" titreId="contact-titre">
      <div className="max-w-2xl">
        <h2
          id="contact-titre"
          className="text-2xl font-bold text-balance sm:text-3xl"
        >
          Nous contacter
        </h2>
        <p className="mt-3 text-pretty text-muted-foreground sm:text-lg">
          Par téléphone, par e-mail ou directement à la boutique.
        </p>
      </div>

      {/* Une seule fiche : les coordonnées, puis le plan (à droite dès md). */}
      <div className="mt-8 grid grid-cols-1 overflow-hidden rounded-2xl border bg-card shadow-sm md:mt-10 md:grid-cols-2 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <ContactInfo />
        <CarteContact />
      </div>
    </Bande>
  );
}
