"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { MapPin, Phone, Mail } from "lucide-react";
import { services } from "@/lib/navigation";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";

const ADRESSE_HREF =
  "https://www.google.com/maps/place/Cleacode/@48.8632673,2.3722557,17z";

export function Footer() {
  return (
    <footer className="border-t bg-card">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 lg:px-8 md:grid-cols-3"
      >
        {/* Colonne 1 — Identité */}
        <div>
          <h3 className="text-sm font-semibold uppercase text-muted-foreground">
            À propos
          </h3>
          <Link href="/" className="mt-3 inline-flex items-center">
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
                  className="group/link relative w-fit text-sm transition-colors duration-200 hover:text-primary"
                >
                  {service.label}
                  <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-primary transition-transform duration-200 group-hover/link:scale-x-100" />
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/catalogue-ford"
                className="group/link relative flex w-fit items-center gap-1.5 text-sm transition-colors duration-200 hover:text-primary"
              >
                Catalogue FORD
                <Badge
                  variant="secondary"
                  className="ml-1 h-4 px-1.5 text-[10px]"
                >
                  Pro
                </Badge>
                <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-primary transition-transform duration-200 group-hover/link:scale-x-100" />
              </Link>
            </li>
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
                className="flex items-start gap-2 transition-colors duration-200 hover:text-primary"
              >
                <MapPin className="size-4 shrink-0 text-primary" />
                {CONTACT_BOUTIQUE.adresse}
              </a>
            </li>
            <li>
              <a
                href={`tel:${CONTACT_BOUTIQUE.telephone}`}
                className="flex items-center gap-2 transition-colors duration-200 hover:text-primary"
              >
                <Phone className="size-4 shrink-0 text-primary" />
                {CONTACT_BOUTIQUE.telephoneAffiche}
              </a>
            </li>
            <li>
              <a
                href={`mailto:${CONTACT_BOUTIQUE.email}`}
                className="flex items-center gap-2 transition-colors duration-200 hover:text-primary"
              >
                <Mail className="size-4 shrink-0 text-primary" />
                {CONTACT_BOUTIQUE.email}
              </a>
            </li>
          </ul>
        </div>
      </motion.div>

      {/* Bande du bas */}
      <div className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
          <p>
            &copy; {new Date().getFullYear()} Cleacode. Tous droits réservés.
          </p>
          <div className="flex gap-4">
            <Link
              href="/mentions-legales"
              className="transition-colors duration-200 hover:text-primary"
            >
              Mentions légales
            </Link>
            <Link
              href="/cgv"
              className="transition-colors duration-200 hover:text-primary"
            >
              CGV
            </Link>
            <Link
              href="/confidentialite"
              className="transition-colors duration-200 hover:text-primary"
            >
              Confidentialité
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
