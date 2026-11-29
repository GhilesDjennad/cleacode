import Image from "next/image";
import { Mail, MapPin, Phone } from "lucide-react";
import { StatutOuverture } from "@/components/layout/StatutOuverture";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { cn } from "@/lib/utils";

const { adresse, email, telephone, telephoneAffiche } = CONTACT_BOUTIQUE;

// Lignes de 40 px : cliquables sur toute leur hauteur, sans se chevaucher
const ligneContact =
  "flex min-h-10 w-fit items-center gap-2.5 rounded-sm outline-offset-2 transition-colors focus-visible:outline-2 focus-visible:outline-ring";

export function FooterFord() {
  return (
    <footer className="mt-auto border-t bg-card">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[minmax(0,1fr)_auto] md:gap-12 lg:px-8">
        <div className="max-w-sm">
          <Image
            src="/images/logo_cleacode_no_background.svg"
            alt="Cleacode"
            width={160}
            height={35}
            className="h-auto w-36"
          />
          <p className="mt-3 text-sm text-pretty text-muted-foreground">
            Espace professionnel FORD. Une question sur une référence, une
            commande ou votre facture&nbsp;? La boutique vous répond.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-semibold">Nous contacter</h2>
          <ul className="mt-2 text-sm">
            <li>
              <a
                href={`tel:${telephone}`}
                className={cn(
                  ligneContact,
                  "font-semibold text-primary tabular-nums hover:text-primary/80",
                )}
              >
                <Phone aria-hidden="true" className="size-4 shrink-0" />
                {telephoneAffiche}
              </a>
            </li>
            <li>
              <a
                href={`mailto:${email}`}
                className={cn(
                  ligneContact,
                  "text-foreground hover:text-primary",
                )}
              >
                <Mail
                  aria-hidden="true"
                  className="size-4 shrink-0 text-muted-foreground"
                />
                {email}
              </a>
            </li>
            <li className="flex min-h-10 items-center gap-2.5 text-muted-foreground">
              <MapPin aria-hidden="true" className="size-4 shrink-0" />
              {adresse}
            </li>
          </ul>
          <div className="mt-2 min-h-7">
            <StatutOuverture variante="clair" />
          </div>
        </div>
      </div>
    </footer>
  );
}
