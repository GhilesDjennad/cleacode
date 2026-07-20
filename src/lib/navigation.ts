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
};

export const services: ServiceLink[] = [
  { label: "Auto / Moto", href: "/auto-moto", icon: Car },
  { label: "Clés brevetées", href: "/cles-brevetees", icon: ShieldCheck },
  { label: "Serrurerie", href: "/serrurerie", icon: KeyRound },
  {
    label: "Reproduction télécommandes",
    href: "/reproduction-telecommandes",
    icon: Radio,
  },
];

export const navLinks: NavLink[] = [{ label: "Contact", href: "/contact" }];
