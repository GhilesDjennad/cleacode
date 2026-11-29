import Image from "next/image";
import Link from "next/link";
import { Lock, Mail, MapPin, Phone } from "lucide-react";
import { LienNav } from "@/components/commun/LienNav";
import { StatutOuverture } from "@/components/layout/StatutOuverture";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { services } from "@/lib/navigation";
import { cn } from "@/lib/utils";

const { adresse, telephone, telephoneAffiche, email } = CONTACT_BOUTIQUE;

// Même lien que la section contact : Google Maps en mode itinéraire, depuis la
// position du visiteur.
const URL_ITINERAIRE = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`Cleacode, ${adresse}`)}`;

type Lien = {
  href: string;
  label: string;
  // Page réservée aux comptes professionnels.
  pro?: boolean;
};

const LIENS_PRO: Lien[] = [
  { href: "/acces-pro/login", label: "Accès pro" },
  { href: "/catalogue-ford", label: "Catalogue FORD", pro: true },
];

// Pages obligatoires : mentions légales, CGV de la vente en ligne, données
// personnelles.
const LIENS_LEGAUX: Lien[] = [
  { href: "/mentions-legales", label: "Mentions légales" },
  { href: "/cgv", label: "CGV" },
  { href: "/confidentialite", label: "Confidentialité" },
];

const titreColonne = "text-sm font-semibold text-foreground";
const lienPied = "text-sm text-muted-foreground hover:text-primary";

// Le pied de page répond à l'en-tête : un étage blanc (la marque, les liens,
// la boutique), puis un étage bleu qui ferme la page.
// Composant serveur : aucun JavaScript, sauf le statut d'ouverture, calculé
// dans le navigateur.
export function Footer() {
  return (
    <footer className="border-t bg-card">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-10 px-4 py-12 sm:px-6 md:grid-cols-3 md:gap-x-10 md:py-16 lg:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))] lg:gap-x-8 lg:px-8 xl:gap-x-12">
        {/* La marque */}
        <div className="col-span-2 md:col-span-3 lg:col-span-1">
          <Link
            href="/"
            className="inline-flex rounded-sm outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
          >
            <Image
              src="/images/logo_cleacode_no_background.svg"
              alt="Cleacode, accueil"
              width={160}
              height={35}
            />
          </Link>
          <p className="mt-4 max-w-xs text-sm text-pretty text-muted-foreground">
            Reproduction de clés, de télécommandes et de badges, à la boutique
            ou à distance.
          </p>
          <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
            <Lock aria-hidden="true" className="size-4 shrink-0 text-primary" />
            Paiement en ligne sécurisé par Stripe.
          </p>
        </div>

        {/* Particuliers et professionnels : deux listes courtes, côte à côte
            dès le mobile. */}
        <nav aria-labelledby="pied-services">
          <h2 id="pied-services" className={titreColonne}>
            Services
          </h2>
          <ul className="mt-4 flex flex-col gap-5">
            {services.map(({ href, label }) => (
              <li key={href}>
                <LienNav href={href} className={lienPied}>
                  {label}
                </LienNav>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-labelledby="pied-pro">
          <h2 id="pied-pro" className={titreColonne}>
            Professionnels
          </h2>
          <ul className="mt-4 flex flex-col gap-5">
            {LIENS_PRO.map(({ href, label, pro }) => (
              <li key={href}>
                <LienNav href={href} className={lienPied}>
                  {label}
                  {pro && (
                    <>
                      {" "}
                      <span className="ml-0.5 inline-block rounded-sm bg-primary/10 px-1.5 py-0.5 align-middle text-xs leading-none font-semibold text-primary">
                        Pro
                      </span>
                    </>
                  )}
                </LienNav>
              </li>
            ))}
          </ul>
        </nav>

        {/* La boutique */}
        <div className="col-span-2 md:col-span-1">
          <h2 className={titreColonne}>La boutique</h2>
          <address className="mt-4 not-italic">
            <ul className="flex flex-col gap-5">
              <li>
                <LienNav
                  href={URL_ITINERAIRE}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(lienPied, "flex items-start gap-2")}
                >
                  <MapPin
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-primary"
                  />
                  <span>
                    {adresse.split(", ").map((ligne) => (
                      <span key={ligne} className="block">
                        {ligne}
                      </span>
                    ))}
                    <span className="sr-only">
                      {" "}
                      (itinéraire, s&apos;ouvre dans un nouvel onglet)
                    </span>
                  </span>
                </LienNav>
              </li>
              <li>
                <LienNav
                  href={`tel:${telephone}`}
                  className={cn(lienPied, "flex items-center gap-2")}
                >
                  <Phone
                    aria-hidden="true"
                    className="size-4 shrink-0 text-primary"
                  />
                  <span className="tabular-nums">{telephoneAffiche}</span>
                </LienNav>
              </li>
              <li>
                <LienNav
                  href={`mailto:${email}`}
                  className={cn(lienPied, "flex items-center gap-2")}
                >
                  <Mail
                    aria-hidden="true"
                    className="size-4 shrink-0 text-primary"
                  />
                  {email}
                </LienNav>
              </li>
            </ul>
          </address>
          {/* Statut calculé dans le navigateur : sa hauteur est réservée. */}
          <div className="mt-5 min-h-7">
            <StatutOuverture variante="clair" />
          </div>
        </div>
      </div>

      {/* Étage bleu : la même barre que sous l'en-tête, pour fermer la page. */}
      <div className="bg-primary text-primary-foreground">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-5 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p className="text-primary-foreground/80">
            &copy; {new Date().getFullYear()} Cleacode
          </p>
          <nav aria-label="Informations légales">
            <ul className="flex flex-wrap gap-x-6 gap-y-5">
              {LIENS_LEGAUX.map(({ href, label }) => (
                <li key={href}>
                  <LienNav
                    href={href}
                    className="text-primary-foreground/80 hover:text-primary-foreground focus-visible:outline-primary-foreground"
                  >
                    {label}
                  </LienNav>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
