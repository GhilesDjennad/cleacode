import type { ReactNode } from "react";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { cn } from "@/lib/utils";

const { adresse, telephone, telephoneAffiche, faxAffiche, email } =
  CONTACT_BOUTIQUE;

const URL_ITINERAIRE = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(adresse)}`;

// Un lien dans une liste de coordonnées n'est pas du texte courant : le
// soulignement discret suffit à le distinguer sans le surcharger.
const soulignement =
  "underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary";

function Ligne({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <div className="py-4">
      <dt className="text-sm text-muted-foreground">{titre}</dt>
      <dd className="mt-1">{children}</dd>
    </div>
  );
}

export function ContactInfo() {
  return (
    <dl className="divide-y border-y">
      <Ligne titre="Téléphone">
        <a
          href={`tel:${telephone}`}
          className={cn("text-2xl font-bold text-primary", soulignement)}
        >
          {telephoneAffiche}
        </a>
      </Ligne>
      <Ligne titre="Adresse">
        <a
          href={URL_ITINERAIRE}
          target="_blank"
          rel="noopener noreferrer"
          className={cn("text-lg", soulignement)}
        >
          {adresse.split(", ").map((ligne) => (
            <span key={ligne} className="block">
              {ligne}
            </span>
          ))}
          <span className="sr-only"> (s&apos;ouvre dans un nouvel onglet)</span>
        </a>
      </Ligne>
      <Ligne titre="Email">
        <a href={`mailto:${email}`} className={cn("text-lg", soulignement)}>
          {email}
        </a>
      </Ligne>
      <Ligne titre="Fax">
        <span className="text-lg text-muted-foreground">{faxAffiche}</span>
      </Ligne>
    </dl>
  );
}
