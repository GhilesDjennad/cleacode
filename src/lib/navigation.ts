import {
  Car,
  ShieldCheck,
  KeyRound,
  Radio,
  IdCard,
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
    label: "Reproduction de clés auto/moto",
    href: "/auto-moto/reproduction-cles",
    icon: Car,
    description: "Reproduction de clés pour voitures et deux-roues.",
    image: "/images/services/reproduction-cles-auto.jpg",
  },
  {
    label: "Plaques d'immatriculation",
    href: "/auto-moto/plaques-immatriculation",
    icon: IdCard,
    description: "Fabrication de plaques d'immatriculation aux normes.",
    image: "/images/services/plaques-immatriculation.jpg",
  },
  {
    label: "Clés brevetées",
    href: "/cles-brevetees",
    icon: ShieldCheck,
    description:
      "Duplication sécurisée de vos clés protégées, avec carte de propriété.",
    image: "/images/services/cles-brevetees.jpg",
  },
  {
    label: "Serrurerie",
    href: "/serrurerie",
    icon: KeyRound,
    description:
      "Ouverture, remplacement et pose de serrures, dépannage urgent.",
    image: "/images/services/serrurerie.jpg",
  },
  {
    label: "Reproduction télécommandes",
    href: "/reproduction-telecommandes",
    icon: Radio,
    description: "Portails, garages, barrières et volets roulants.",
    image: "/images/services/telecommandes.jpg",
  },
];

export const navLinks: NavLink[] = [
  { label: "Accueil", href: "/" },
  { label: "Contact", href: "/contact" },
];
