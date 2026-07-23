"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Lock, Menu, ShoppingCart } from "lucide-react";
import { services } from "@/lib/navigation";
import { useCart } from "@/lib/catalogue/CartContext";
import { CartSheet } from "@/components/catalogue/CartSheet";

export function Header() {
  const [open, setOpen] = useState(false);
  const [panierOuvert, setPanierOuvert] = useState(false);
  const { nombreArticles } = useCart();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md shadow-sm">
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

        {/* Nav desktop */}
        <NavigationMenu className="hidden items-center md:flex">
          <NavigationMenuList className="gap-1">
            <NavigationMenuItem>
              <NavigationMenuLink render={<Link href="/" />}>
                Accueil
              </NavigationMenuLink>
            </NavigationMenuItem>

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

            <NavigationMenuItem>
              <NavigationMenuLink render={<Link href="/#contact" />}>
                Contact
              </NavigationMenuLink>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>

        <div className="flex items-center gap-2">
          <Button
            render={<Link href="/acces-pro" />}
            variant="outline"
            className="hidden md:inline-flex"
          >
            <Lock />
            Accès pro
          </Button>

          {/* Icône panier, visible partout */}
          <Button
            variant="outline"
            size="icon"
            className="relative"
            onClick={() => setPanierOuvert(true)}
          >
            <ShoppingCart className="size-5" />
            {nombreArticles > 0 && (
              <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                {nombreArticles}
              </span>
            )}
          </Button>

          {/* Menu mobile */}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={
                <Button variant="ghost" size="icon" className="md:hidden" />
              }
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-1 px-4">
                <Link
                  href="/"
                  onClick={() => setOpen(false)}
                  className="rounded-md px-2 py-2 text-sm hover:bg-muted"
                >
                  Accueil
                </Link>

                <p className="mb-1 mt-2 text-sm font-medium text-muted-foreground">
                  Services
                </p>
                {services.map((service) => {
                  const Icon = service.icon;
                  return (
                    <Link
                      key={service.href}
                      href={service.href}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-2 rounded-md px-2 py-2 text-sm hover:bg-muted"
                    >
                      <Icon className="size-4 shrink-0" />
                      {service.label}
                    </Link>
                  );
                })}

                <Link
                  href="/#contact"
                  onClick={() => setOpen(false)}
                  className="rounded-md px-2 py-2 text-sm hover:bg-muted"
                >
                  Contact
                </Link>

                <Button
                  render={
                    <Link href="/acces-pro" onClick={() => setOpen(false)} />
                  }
                  variant="outline"
                  className="mt-4"
                >
                  <Lock />
                  Accès pro
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      <CartSheet open={panierOuvert} onOpenChange={setPanierOuvert} />
    </header>
  );
}
