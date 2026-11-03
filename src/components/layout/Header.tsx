"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "motion/react";
import { X } from "lucide-react";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/components/ui/navigation-menu";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import { Menu, ShoppingCart, Car, Mail } from "lucide-react";
import { services } from "@/lib/navigation";
import { useCart } from "@/lib/catalogue/CartContext";
import { CartSheet } from "@/components/catalogue/CartSheet";
import { Separator } from "@/components/ui/separator";
import { AccesProMenu } from "@/components/acces-pro/AccesProMenu";
import { LienBouton } from "@/components/commun/LienBouton";

export function Header() {
  const [open, setOpen] = useState(false);
  const [panierOuvert, setPanierOuvert] = useState(false);
  const { nombreArticles } = useCart();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-card shadow-sm">
      {" "}
      {/* Barre principale */}
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center">
          <Image
            src="/images/logo_cleacode_no_background.svg"
            alt="Cleacode"
            width={200}
            height={44}
            priority
            className="h-auto w-50"
          />
        </Link>

        <div className="flex items-center gap-5">
          <Link
            href="/#contact"
            className="group/link relative hidden items-center gap-1.5 py-1 text-sm font-medium text-muted-foreground transition-colors hover:text-primary md:flex"
          >
            <Mail className="size-4 transition-transform duration-200 group-hover/link:-rotate-12 group-hover/link:scale-110" />
            Contact
            <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-primary transition-transform duration-200 group-hover/link:scale-x-100" />
          </Link>

          <div className="hidden md:block">
            <AccesProMenu />
          </div>

          {/* Icône panier, visible partout */}
          <Button
            variant="outline"
            size="icon"
            className="group relative size-11 transition-colors hover:border-primary/40 hover:bg-primary/5 md:size-9"
            aria-label={`Ouvrir le panier, ${nombreArticles} article${nombreArticles > 1 ? "s" : ""}`}
            onClick={() => setPanierOuvert(true)}
          >
            <ShoppingCart className="size-5 transition-transform duration-200 group-hover:-rotate-12 group-hover:scale-110" />
            <AnimatePresence>
              {nombreArticles > 0 && (
                <motion.span
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 500, damping: 20 }}
                  className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground"
                >
                  {nombreArticles}
                </motion.span>
              )}
            </AnimatePresence>
          </Button>

          {/* Menu mobile */}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-11 md:hidden"
                  aria-label="Ouvrir le menu"
                />
              }
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="right" showCloseButton={false}>
              <SheetHeader className="flex h-14 flex-row items-center justify-between bg-primary px-4">
                <SheetTitle className="text-primary-foreground">
                  Menu
                </SheetTitle>
                <SheetClose
                  render={
                    <button
                      type="button"
                      className="flex size-11 cursor-pointer items-center justify-center rounded-md text-primary-foreground hover:bg-primary-foreground/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground"
                    />
                  }
                >
                  <X className="size-5" />
                  <span className="sr-only">Fermer</span>
                </SheetClose>
              </SheetHeader>
              <div className="flex flex-col px-4">
                {services.map((service, index) => {
                  const Icon = service.icon;
                  return (
                    <div key={service.href}>
                      <Link
                        href={service.href}
                        onClick={() => setOpen(false)}
                        className="group/link flex items-center gap-2 rounded-md px-2 py-3 text-sm hover:bg-muted hover:text-primary"
                      >
                        <Icon className="size-4 text-muted-foreground transition-colors group-hover/link:text-primary" />
                        {service.label}
                      </Link>
                      {index < services.length - 1 && (
                        <Separator className="my-1" />
                      )}
                    </div>
                  );
                })}

                <Separator className="my-1" />

                <Link
                  href="/catalogue-ford"
                  onClick={() => setOpen(false)}
                  className="group/link flex items-center gap-2 rounded-md px-2 py-3 text-sm hover:bg-muted hover:text-primary"
                >
                  <Car className="size-4 text-muted-foreground transition-colors group-hover/link:text-primary" />
                  Catalogue FORD
                </Link>

                <Separator className="my-1" />

                <AccesProMenu
                  variant="menu"
                  onNavigate={() => setOpen(false)}
                />

                <LienBouton
                  href="/#contact"
                  onClick={() => setOpen(false)}
                  variant="outline"
                  className="mt-4"
                >
                  <Mail className="size-4" />
                  Contact
                </LienBouton>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
      {/* Sous-barre de navigation, desktop uniquement */}
      <div className="hidden bg-primary md:block">
        <div className="mx-auto flex h-12 max-w-5xl items-center justify-center gap-6 px-4">
          <NavigationMenu>
            <NavigationMenuList className="gap-6">
              {services.map((service) => (
                <NavigationMenuItem key={service.href}>
                  <NavigationMenuLink
                    render={<Link href={service.href} />}
                    className="group/link relative bg-transparent py-1 text-sm font-medium text-primary-foreground/80 transition-colors outline-none hover:bg-transparent hover:text-primary-foreground focus:bg-transparent focus:text-primary-foreground focus-visible:bg-transparent focus-visible:text-primary-foreground focus-visible:ring-2 focus-visible:ring-primary-foreground data-active:bg-transparent data-active:text-primary-foreground"
                  >
                    {service.label}
                    <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-primary-foreground transition-transform duration-200 group-hover/link:scale-x-100" />
                  </NavigationMenuLink>
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>

          <Separator
            orientation="vertical"
            className="h-5 bg-primary-foreground/20"
          />

          <motion.div whileHover={{ y: -1 }} transition={{ duration: 0.15 }}>
            <Link
              href="/catalogue-ford"
              className="flex items-center gap-1.5 rounded-sm text-sm font-medium text-primary-foreground/80 transition-colors hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground"
            >
              <Car className="size-4" />
              Catalogue FORD
            </Link>
          </motion.div>
        </div>
      </div>
      <CartSheet open={panierOuvert} onOpenChange={setPanierOuvert} />
    </header>
  );
}
