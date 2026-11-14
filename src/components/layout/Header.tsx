"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Car, Mail, Menu, ShoppingCart, X } from "lucide-react";
import { AccesProMenu } from "@/components/acces-pro/AccesProMenu";
import { CartSheet } from "@/components/catalogue/CartSheet";
import { LienBouton } from "@/components/commun/LienBouton";
import { LienNav } from "@/components/commun/LienNav";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useCart } from "@/lib/catalogue/CartContext";
import { services } from "@/lib/navigation";
import { cn } from "@/lib/utils";

const HREF_CONTACT = "/#contact";
const HREF_CATALOGUE = "/catalogue-ford";

// Liens de la sous-barre (texte clair sur fond bleu) : seul le niveau de blanc
// change entre le repos, le survol et la page courante.
const lienBarre =
  "py-1 text-sm font-medium text-primary-foreground/80 hover:text-primary-foreground focus-visible:outline-primary-foreground aria-[current=page]:text-primary-foreground";

// Lignes du menu mobile : 44 px de haut (py-3 + une ligne de 20 px).
const ligneMenu =
  "group/ligne flex items-center gap-2 rounded-md px-2 py-3 text-sm hover:bg-muted hover:text-primary focus-visible:outline-2 focus-visible:outline-ring aria-[current=page]:bg-muted aria-[current=page]:font-medium aria-[current=page]:text-primary";

// Un lien est « actif » sur sa page et sur les pages qu'elle contient. Un lien
// d'ancre (/#contact) ne mène jamais à une page : il n'est donc jamais actif.
function estActif(pathname: string | null, href: string) {
  return (
    pathname !== null && (pathname === href || pathname.startsWith(`${href}/`))
  );
}

export function Header() {
  const [menuOuvert, setMenuOuvert] = useState(false);
  const [panierOuvert, setPanierOuvert] = useState(false);
  const { nombreArticles } = useCart();
  const pathname = usePathname();

  const fermerMenu = () => setMenuOuvert(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-card shadow-sm">
      {/* Premier élément focusable de la page : invisible tant qu'il n'a pas le
          focus, il évite de tabuler à travers tout l'en-tête. */}
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:outline-2 focus:outline-offset-2 focus:outline-ring"
      >
        Aller au contenu principal
      </a>

      {/* Barre principale */}
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* min-w-0 + w-full : à 320 px le logo rétrécit au lieu de déborder. */}
        <Link
          href="/"
          className="flex min-w-0 items-center rounded-sm outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
        >
          <Image
            src="/images/logo_cleacode_no_background.svg"
            alt="Cleacode, accueil"
            width={200}
            height={44}
            priority
            className="h-auto w-full max-w-50"
          />
        </Link>

        <div className="flex items-center gap-2 sm:gap-5">
          <LienNav
            href={HREF_CONTACT}
            className="hidden items-center gap-1.5 py-1 text-sm font-medium text-muted-foreground hover:text-primary md:flex"
          >
            <Mail className="size-4 transition-transform duration-200 group-hover/lien:scale-110 group-hover/lien:-rotate-12" />
            Contact
          </LienNav>

          <div className="hidden md:block">
            <AccesProMenu />
          </div>

          {/* Panier, visible partout. Dès md le bouton mesure 36 px : after:-inset-1.25
              agrandit la zone cliquable à 44 px sans changer son apparence (la
              bordure de 1 px est déjà comptée dans les 36 px, d'où 5 px et non 4). */}
          <Button
            variant="outline"
            size="icon"
            className="group relative size-11 transition-colors hover:border-primary/40 hover:bg-primary/5 md:size-9 md:after:absolute md:after:-inset-1.25"
            aria-label={`Ouvrir le panier, ${nombreArticles} article${nombreArticles > 1 ? "s" : ""}`}
            aria-haspopup="dialog"
            aria-expanded={panierOuvert}
            onClick={() => setPanierOuvert(true)}
          >
            <ShoppingCart className="size-5 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-12" />
            {/* Toujours présent : une transition CSS se rejoue dans les deux sens
                et ne s'anime pas au premier affichage. aria-hidden : le nombre est
                déjà dans le nom du bouton. min-w-5 + px-1 : la pastille s'élargit
                avec le nombre au lieu de le laisser déborder du cercle. */}
            <span
              aria-hidden="true"
              className={cn(
                "absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs font-bold text-primary-foreground tabular-nums transition-[opacity,scale] duration-300 ease-out motion-reduce:transition-none",
                nombreArticles > 0
                  ? "scale-100 opacity-100"
                  : "scale-25 opacity-0",
              )}
            >
              {nombreArticles}
            </span>
          </Button>

          {/* Menu mobile */}
          <Sheet open={menuOuvert} onOpenChange={setMenuOuvert}>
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
                <nav aria-label="Principale">
                  <ul>
                    {services.map((service) => {
                      const Icon = service.icon;
                      return (
                        <li key={service.href} className="border-b py-1">
                          <Link
                            href={service.href}
                            onClick={fermerMenu}
                            aria-current={
                              estActif(pathname, service.href)
                                ? "page"
                                : undefined
                            }
                            className={ligneMenu}
                          >
                            <Icon className="size-4 text-muted-foreground transition-colors group-hover/ligne:text-primary group-aria-[current=page]/ligne:text-primary" />
                            {service.label}
                          </Link>
                        </li>
                      );
                    })}
                    <li className="border-b py-1">
                      <Link
                        href={HREF_CATALOGUE}
                        onClick={fermerMenu}
                        aria-current={
                          estActif(pathname, HREF_CATALOGUE)
                            ? "page"
                            : undefined
                        }
                        className={ligneMenu}
                      >
                        <Car className="size-4 text-muted-foreground transition-colors group-hover/ligne:text-primary group-aria-[current=page]/ligne:text-primary" />
                        Catalogue FORD
                      </Link>
                    </li>
                    <li className="py-1">
                      <AccesProMenu
                        variant="menu"
                        onNavigate={fermerMenu}
                        classeLigne={ligneMenu}
                      />
                    </li>
                  </ul>
                </nav>

                <LienBouton
                  href={HREF_CONTACT}
                  onClick={fermerMenu}
                  variant="outline"
                  className="mt-4 h-11 w-full"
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
        <nav
          aria-label="Principale"
          className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8"
        >
          {/* gap-4 d'abord : à 768 px (iPad en portrait) les cinq liens ne tiennent
              pas sur une ligne avec gap-6, et « Télécommandes et badges » passe sur
              deux lignes dans une barre de 48 px. */}
          <ul className="flex h-12 items-center justify-center gap-4 lg:gap-8">
            {services.map((service) => (
              <li key={service.href}>
                <LienNav
                  href={service.href}
                  actif={estActif(pathname, service.href)}
                  className={lienBarre}
                >
                  {service.label}
                </LienNav>
              </li>
            ))}
            <li
              aria-hidden="true"
              className="h-5 w-px bg-primary-foreground/20"
            />
            <li>
              <LienNav
                href={HREF_CATALOGUE}
                actif={estActif(pathname, HREF_CATALOGUE)}
                className={cn("flex items-center gap-1.5", lienBarre)}
              >
                <Car className="size-4" />
                Catalogue FORD
              </LienNav>
            </li>
          </ul>
        </nav>
      </div>

      <CartSheet open={panierOuvert} onOpenChange={setPanierOuvert} />
    </header>
  );
}
