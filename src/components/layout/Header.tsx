import Link from "next/link";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import {
  Lock,
  Car,
  ShieldCheck,
  KeyRound,
  Radio,
  type LucideIcon,
} from "lucide-react";

type NavLink = {
  label: string;
  href: string;
};

type ServiceLink = {
  label: string;
  href: string;
  icon: LucideIcon;
};

const services: ServiceLink[] = [
  { label: "Auto / Moto", href: "/auto-moto", icon: Car },
  { label: "Clés brevetées", href: "/cles-brevetees", icon: ShieldCheck },
  { label: "Serrurerie", href: "/serrurerie", icon: KeyRound },
  {
    label: "Reproduction télécommandes",
    href: "/reproduction-telecommandes",
    icon: Radio,
  },
];

const navLinks: NavLink[] = [{ label: "Contact", href: "/contact" }];

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center">
          <Image
            src="/images/logo_cleacode.svg"
            alt="Cleacode"
            width={200}
            height={44}
            priority
          />
        </Link>

        <NavigationMenu className="hidden items-center md:flex">
          <NavigationMenuList className="gap-1">
            <NavigationMenuItem>
              <NavigationMenuTrigger>Services</NavigationMenuTrigger>
              <NavigationMenuContent>
                <ul className="grid w-64 gap-1 p-2">
                  {services.map((service) => {
                    const Icon = service.icon;
                    return (
                      <li key={service.href}>
                        <NavigationMenuLink
                          render={<Link href={service.href} />}
                        >
                          <Icon className="size-4 shrink-0" />
                          {service.label}
                        </NavigationMenuLink>
                      </li>
                    );
                  })}
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>

            {navLinks.map((link) => (
              <NavigationMenuItem key={link.href}>
                <NavigationMenuLink render={<Link href={link.href} />}>
                  {link.label}
                </NavigationMenuLink>
              </NavigationMenuItem>
            ))}
          </NavigationMenuList>
        </NavigationMenu>

        <Button
          render={<Link href="/acces-pro" />}
          variant="outline"
          className="hidden md:inline-flex"
        >
          <Lock />
          Accès pro
        </Button>
      </div>
    </header>
  );
}
