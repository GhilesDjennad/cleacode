import {
  Car,
  ShieldCheck,
  Radio,
  KeyRound,
  type LucideIcon,
} from "lucide-react";

export type NavLink = {
  label: string;
  href: string;
};

export type ServiceLink = {
  label: string;
  href: string;
  icon: LucideIcon;
  description: string;
  image: string;
};

export const services: ServiceLink[] = [
  {
    label: "Clés brevetées",
    href: "/cles-brevetees",
    icon: ShieldCheck,
    description:
      "Duplication sécurisée de vos clés protégées, avec carte de propriété.",
    image: "/images/services/cles-brevetees.jpg",
  },
  {
    label: "Clé classique",
    href: "/cle-classique",
    icon: KeyRound,
    description:
      "Envoyez 2 photos de votre clé et recevez un devis rapidement.",
    image: "/images/services/cle-classique.jpg",
  },
  {
    label: "Reproduction télécommandes et badges",
    href: "/reproduction-telecommandes",
    icon: Radio,
    description: "Portails, garages, barrières, volets roulants et badges.",
    image: "/images/services/telecommandes.jpg",
  },
  {
    label: "Reproduction de clés auto/moto",
    href: "/auto-moto/reproduction-cles",
    icon: Car,
    description: "Reproduction de clés pour voitures et deux-roues.",
    image: "/images/services/reproduction-cles-auto.jpg",
  },
];

export const navLinks: NavLink[] = [
  { label: "Accueil", href: "/" },
  { label: "Contact", href: "/contact" },
];
