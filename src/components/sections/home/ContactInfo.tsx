import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Mail, MapPin, Navigation, Phone } from "lucide-react";
import { StatutOuverture } from "@/components/layout/StatutOuverture";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { cn } from "@/lib/utils";
import { BoutonCopier } from "./BoutonCopier";

const { adresse, telephone, telephoneAffiche, faxAffiche, email } =
  CONTACT_BOUTIQUE;

// Itinéraire Google Maps depuis la position du visiteur : l'application sur
// mobile quand elle est installée, le navigateur sinon.
const URL_ITINERAIRE = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`Cleacode, ${adresse}`)}`;

const soulignement =
  "rounded-sm underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

type LigneProps = {
  icone: LucideIcon;
  titre: string;
  children: ReactNode;
};

// L'icône est rangée dans le <dt> (seuls <dt> et <dd> sont permis dans un
// groupe de <dl>) puis placée dans la marge gauche.
function Ligne({ icone: Icone, titre, children }: LigneProps) {
  return (
    <div className="relative py-5 pl-14">
      <dt className="text-sm text-muted-foreground">
        <span
          aria-hidden="true"
          className="absolute top-5 left-0 flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary"
        >
          <Icone className="size-5" />
        </span>
        {titre}
      </dt>
      <dd className="mt-1">{children}</dd>
    </div>
  );
}

export function ContactInfo() {
  return (
    <div className="p-6 sm:p-8">
      {/* La marge négative annule l'espace au-dessus de la première ligne et
          sous la dernière : seuls les filets séparent les lignes. */}
      <dl className="-my-5 divide-y">
        <Ligne icone={Phone} titre="Téléphone">
          <a
            href={`tel:${telephone}`}
            className={cn(
              "text-2xl font-bold text-primary tabular-nums sm:text-3xl",
              soulignement,
              // Sur un si grand numéro, le trait automatique paraît épais.
              "decoration-1 underline-offset-[0.22em]",
            )}
          >
            {telephoneAffiche}
          </a>
          {/* Statut calculé dans le navigateur : sa hauteur est réservée pour
              que rien ne saute à son arrivée. */}
          <div className="mt-2 min-h-7">
            <StatutOuverture variante="clair" />
          </div>
        </Ligne>

        <Ligne icone={MapPin} titre="Adresse">
          <p className="text-lg">
            {adresse.split(", ").map((ligne) => (
              <span key={ligne} className="block">
                {ligne}
              </span>
            ))}
          </p>
          <a
            href={URL_ITINERAIRE}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "mt-2 inline-flex items-center gap-1.5 font-medium text-primary",
              soulignement,
            )}
          >
            <Navigation aria-hidden="true" className="size-4" />
            Itinéraire
            <span className="sr-only">
              {" "}
              (s&apos;ouvre dans un nouvel onglet)
            </span>
          </a>
        </Ligne>

        <Ligne icone={Mail} titre="E-mail">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <a
              href={`mailto:${email}`}
              // Peut se couper n'importe où si la place manque (très petits
              // écrans, adresse plus longue un jour) plutôt que de déborder.
              className={cn("text-base wrap-anywhere sm:text-lg", soulignement)}
            >
              {email}
            </a>
            <BoutonCopier texte={email} nom="l'adresse e-mail" />
          </div>
        </Ligne>
      </dl>

      <p className="mt-6 border-t pt-5 text-sm text-muted-foreground">
        Fax&nbsp;: <span className="whitespace-nowrap">{faxAffiche}</span>
      </p>
    </div>
  );
}
