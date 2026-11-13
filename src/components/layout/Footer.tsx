import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { LienNav } from "@/components/commun/LienNav";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { services } from "@/lib/navigation";

const ADRESSE_HREF =
  "https://www.google.com/maps/place/Cleacode/@48.8632673,2.3722557,17z";

const liensLegaux = [
  { href: "/mentions-legales", label: "Mentions légales" },
  { href: "/cgv", label: "CGV" },
  { href: "/confidentialite", label: "Confidentialité" },
];

// Composant serveur : pas de "use client", donc aucun JavaScript envoyé pour le
// pied de page, et son contenu est visible dès le premier affichage.
export function Footer() {
  return (
    <footer className="border-t bg-card">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16 lg:px-8">
        {/* Identité */}
        <div>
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
            Spécialiste de la reproduction de clés, serrurerie et télécommandes
            à Paris 11e.
          </p>
        </div>

        <div className="grid gap-10 sm:grid-cols-2 lg:gap-16">
          {/* Liens rapides */}
          <nav aria-labelledby="pied-services">
            <h2 id="pied-services" className="text-base font-semibold">
              Nos services
            </h2>
            <ul className="mt-4 flex flex-col gap-5">
              {services.map((service) => (
                <li key={service.href}>
                  <LienNav
                    href={service.href}
                    className="text-sm hover:text-primary"
                  >
                    {service.label}
                  </LienNav>
                </li>
              ))}
              <li>
                <LienNav
                  href="/catalogue-ford"
                  className="flex items-center gap-2 text-sm hover:text-primary"
                >
                  Catalogue FORD
                  <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
                    Pro
                  </span>
                </LienNav>
              </li>
            </ul>
          </nav>

          {/* Contact */}
          <div>
            <h2 className="text-base font-semibold">Contact</h2>
            <address className="mt-4 not-italic">
              <ul className="flex flex-col gap-5 text-sm">
                <li>
                  <LienNav
                    href={ADRESSE_HREF}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-2 hover:text-primary"
                  >
                    <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                    <span>
                      {CONTACT_BOUTIQUE.adresse}
                      <span className="sr-only">
                        {" "}
                        (s&apos;ouvre dans un nouvel onglet)
                      </span>
                    </span>
                  </LienNav>
                </li>
                <li>
                  <LienNav
                    href={`tel:${CONTACT_BOUTIQUE.telephone}`}
                    className="flex items-center gap-2 hover:text-primary"
                  >
                    <Phone className="size-4 shrink-0 text-primary" />
                    {CONTACT_BOUTIQUE.telephoneAffiche}
                  </LienNav>
                </li>
                <li>
                  <LienNav
                    href={`mailto:${CONTACT_BOUTIQUE.email}`}
                    className="flex items-center gap-2 hover:text-primary"
                  >
                    <Mail className="size-4 shrink-0 text-primary" />
                    {CONTACT_BOUTIQUE.email}
                  </LienNav>
                </li>
              </ul>
            </address>
          </div>
        </div>
      </div>

      {/* Bande du bas */}
      <div className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            &copy; {new Date().getFullYear()} Cleacode. Tous droits réservés.
          </p>
          <nav aria-label="Informations légales">
            <ul className="flex flex-wrap gap-x-6 gap-y-5">
              {liensLegaux.map((lien) => (
                <li key={lien.href}>
                  <LienNav href={lien.href} className="hover:text-primary">
                    {lien.label}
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
