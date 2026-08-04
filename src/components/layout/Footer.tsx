import Link from "next/link";
import { MapPin, Phone, Mail } from "lucide-react";
import { services } from "@/lib/navigation";
import Image from "next/image";

const ADRESSE_HREF =
  "https://www.google.com/maps/place/Cleacode/@48.8632673,2.3722557,17z";

export function Footer() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 lg:px-8 md:grid-cols-3">
        {/* Colonne 1 — Identité */}
        <div>
          <Link href="/" className="inline-flex items-center">
            <Image
              src="/images/logo_cleacode_no_background.svg"
              alt="Cleacode"
              width={160}
              height={35}
            />
          </Link>
          <p className="mt-2 text-sm text-muted-foreground">
            Spécialiste de la reproduction de clés, serrurerie et télécommandes
            à Paris 11e.
          </p>
        </div>

        {/* Colonne 2 — Liens rapides */}
        <div>
          <h3 className="text-sm font-semibold uppercase text-muted-foreground">
            Nos services
          </h3>
          <ul className="mt-3 flex flex-col gap-2">
            {services.map((service) => (
              <li key={service.href}>
                <Link
                  href={service.href}
                  className="text-sm hover:text-primary"
                >
                  {service.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Colonne 3 — Contact */}
        <div>
          <h3 className="text-sm font-semibold uppercase text-muted-foreground">
            Contact
          </h3>
          <ul className="mt-3 flex flex-col gap-2 text-sm">
            <li>
              <a
                href={ADRESSE_HREF}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-2 hover:text-primary"
              >
                <MapPin className="size-4 shrink-0 text-primary" />
                98 Bv. Richard Lenoir, 75011 Paris
              </a>
            </li>
            <li>
              <a
                href="tel:+33147003018"
                className="flex items-center gap-2 hover:text-primary"
              >
                <Phone className="size-4 shrink-0 text-primary" />
                01 47 00 30 18
              </a>
            </li>
            <li>
              <a
                href="mailto:contact@cleacode.com"
                className="flex items-center gap-2 hover:text-primary"
              >
                <Mail className="size-4 shrink-0 text-primary" />
                contact@cleacode.com
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Bande du bas */}
      <div className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
          <p>
            &copy; {new Date().getFullYear()} Cleacode. Tous droits réservés.
          </p>
          <div className="flex gap-4">
            <Link href="/mentions-legales" className="hover:text-primary">
              Mentions légales
            </Link>
            <Link href="/confidentialite" className="hover:text-primary">
              Confidentialité
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
