import type { LucideIcon } from "lucide-react";
import { BadgeEuro, Car } from "lucide-react";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";

export type AvantagePro = {
  icone: LucideIcon;
  titre: string;
  detail: string;
};

// Ce que le compte pro ouvre sur le site.
export const AVANTAGES_PRO: AvantagePro[] = [
  {
    icone: BadgeEuro,
    titre: "Tarifs professionnels",
    detail: "Sur les clés brevetées.",
  },
  {
    icone: Car,
    titre: "Catalogue Ford",
    detail: "Selon votre activité, avec règlement sur facture mensuelle.",
  },
];

// La demande d'accès part par e-mail, déjà rédigée : l'objet la rend facile à
// repérer, le corps liste ce qu'il faut pour créer la fiche client. Les liens
// mailto attendent des fins de ligne CRLF (RFC 6068).
const OBJET_DEMANDE = "Demande d'accès professionnel";
const CORPS_DEMANDE = [
  "Bonjour,",
  "",
  "Je souhaite ouvrir un compte professionnel Cleacode.",
  "",
  "Société :",
  "Activité :",
  "Adresse :",
  "Téléphone :",
].join("\r\n");

export const HREF_DEMANDE_ACCES = `mailto:${CONTACT_BOUTIQUE.email}?subject=${encodeURIComponent(OBJET_DEMANDE)}&body=${encodeURIComponent(CORPS_DEMANDE)}`;
