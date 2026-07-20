import {
  Car,
  ShieldCheck,
  KeyRound,
  Radio,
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
};

export const services: ServiceLink[] = [
  {
    label: "Auto / Moto",
    href: "/auto-moto",
    icon: Car,
    description:
      "Reproduction de clés et plaques d'immatriculation pour véhicules.",
  },
  {
    label: "Clés brevetées",
    href: "/cles-brevetees",
    icon: ShieldCheck,
    description:
      "Duplication sécurisée de vos clés protégées, avec carte de propriété.",
  },
  {
    label: "Serrurerie",
    href: "/serrurerie",
    icon: KeyRound,
    description:
      "Ouverture, remplacement et pose de serrures, dépannage urgent.",
  },
  {
    label: "Reproduction télécommandes",
    href: "/reproduction-telecommandes",
    icon: Radio,
    description: "Portails, garages, barrières et volets roulants.",
  },
];

export const navLinks: NavLink[] = [{ label: "Contact", href: "/contact" }];
