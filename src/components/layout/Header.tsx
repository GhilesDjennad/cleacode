"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Car, Mail, Menu, Phone, ShoppingCart, X } from "lucide-react";
import { AccesProMenu } from "@/components/acces-pro/AccesProMenu";
import { CartSheet } from "@/components/catalogue/CartSheet";
import { LienBouton } from "@/components/commun/LienBouton";
import { LienNav } from "@/components/commun/LienNav";
import { StatutOuverture } from "@/components/layout/StatutOuverture";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { useCart } from "@/lib/catalogue/CartContext";
import { services } from "@/lib/navigation";
import { cn } from "@/lib/utils";

const { telephone, telephoneAffiche } = CONTACT_BOUTIQUE;

const HREF_CONTACT = "/#contact";
const HREF_CATALOGUE_FORD = "/catalogue-ford";

// Les hauteurs ne changent pas (64 px, puis 64 + 48 px dès md) : le
// scroll-padding-top de globals.css et les ancres restent justes.

// Onglets de la barre bleue : toute la hauteur de la barre est cliquable, un
// trait blanc se déploie en bas au survol et reste sur la page courante. Le
// px-2 / -mx-2 laisse au contour de focus la place de ne pas mordre le texte.
const onglet =
  "relative -mx-2 flex h-full items-center gap-1.5 rounded-sm px-2 text-sm font-medium whitespace-nowrap text-primary-foreground/80 transition-colors hover:text-primary-foreground focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-primary-foreground aria-[current=page]:text-primary-foreground after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:origin-left after:scale-x-0 after:bg-primary-foreground after:transition-transform after:duration-200 hover:after:scale-x-100 aria-[current=page]:after:scale-x-100 motion-reduce:after:transition-none";

// Lignes du menu mobile : 44 px de haut (py-3 + une ligne de 20 px).
const ligneMenu =
  "group/ligne flex items-center gap-2 rounded-md px-2 py-3 text-sm hover:bg-muted hover:text-primary focus-visible:outline-2 focus-visible:outline-ring aria-[current=page]:bg-muted aria-[current=page]:font-medium aria-[current=page]:text-primary";

const iconeLigne =
  "size-4 text-muted-foreground transition-colors group-hover/ligne:text-primary group-aria-[current=page]/ligne:text-primary";

// Boutons-icônes de la barre du haut sur mobile : 44 px, même allure que le
// bouton du panier.
const boutonIcone =
  "inline-flex size-11 items-center justify-center rounded-md border bg-card shadow-xs transition-colors hover:border-primary/40 hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

// Un lien est « actif » sur sa page et sur les pages qu'elle contient. Un lien
// d'ancre (/#contact) ne mène jamais à une page : il n'est donc jamais actif.
function estActif(pathname: string | null, href: string) {
  return (
    pathname !== null && (pathname === href || pathname.startsWith(`${href}/`))
  );
}

// Quand l'adresse contient déjà #contact, le lien ne fait plus rien : on
// descend soi-même jusqu'au bloc. Sur une autre page, il n'existe pas, et le
// lien fait son travail.
function descendreAuContact() {
  document.getElementById("contact")?.scrollIntoView();
}

// Le catalogue Ford demande un compte professionnel : on l'annonce avant le
// clic plutôt que de laisser un particulier tomber sur « Connexion requise ».
function PastillePro({ surBleu = false }: { surBleu?: boolean }) {
  return (
    <span
      className={cn(
        "rounded-sm px-1.5 py-0.5 text-xs leading-none font-semibold",
        surBleu
          ? "bg-primary-foreground/15 text-primary-foreground"
          : "bg-primary/10 text-primary",
      )}
    >
      Pro
    </span>
  );
}

export function Header() {
  const [menuOuvert, setMenuOuvert] = useState(false);
  const [panierOuvert, setPanierOuvert] = useState(false);
  const { nombreArticles } = useCart();
  const pathname = usePathname();

  const fermerMenu = () => setMenuOuvert(false);
  const fordActif = estActif(pathname, HREF_CATALOGUE_FORD);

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

      {/* Étage blanc : la marque à gauche, le comptoir à droite. */}
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6 lg:gap-5 lg:px-8">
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
            loading="eager"
            className="h-auto w-full max-w-50"
          />
        </Link>

        {/* Statut en direct, dès lg. Il n'existe qu'après le montage : son
            conteneur, vide au départ, porte la marge automatique et grandit
            vers la gauche sans déplacer le groupe qui le suit. */}
        <div className="ml-auto hidden lg:block">
          <StatutOuverture variante="clair" />
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-2 md:gap-5 lg:ml-0">
          <a
            href={`tel:${telephone}`}
            className="hidden items-center gap-2 rounded-sm text-sm font-semibold text-primary tabular-nums outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring md:flex"
          >
            <Phone aria-hidden="true" className="size-4" />
            {telephoneAffiche}
          </a>
          <span
            aria-hidden="true"
            className="hidden h-6 w-px bg-border md:block"
          />
          <LienNav
            href={HREF_CONTACT}
            onClick={descendreAuContact}
            className="hidden items-center gap-1.5 py-1 text-sm font-medium text-muted-foreground hover:text-primary md:flex"
          >
            <Mail aria-hidden="true" className="size-4" />
            Contact
          </LienNav>
          <div className="hidden md:block">
            <AccesProMenu />
          </div>

          {/* Mobile : l'appel en un geste. */}
          <a
            href={`tel:${telephone}`}
            aria-label={`Appeler le ${telephoneAffiche}`}
            className={cn(boutonIcone, "text-primary md:hidden")}
          >
            <Phone aria-hidden="true" className="size-5" />
          </a>

          {/* Panier, visible partout. Dès md le bouton mesure 36 px : after:-inset-1.25
              agrandit la zone cliquable à 44 px sans changer son apparence (la
              bordure de 1 px est déjà comptée dans les 36 px, d'où 5 px et non 4). */}
          <Button
            variant="outline"
            size="icon"
            className="relative size-11 transition-colors hover:border-primary/40 hover:bg-primary/5 md:size-9 md:after:absolute md:after:-inset-1.25"
            aria-label={`Ouvrir le panier, ${nombreArticles} article${nombreArticles > 1 ? "s" : ""}`}
            aria-haspopup="dialog"
            aria-expanded={panierOuvert}
            onClick={() => setPanierOuvert(true)}
          >
            <ShoppingCart aria-hidden="true" className="size-5" />
            {/* Toujours présente : la transition se rejoue dans les deux sens et
                ne s'anime pas au premier affichage. Le nombre est déjà dans le
                nom du bouton, d'où aria-hidden. */}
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
              <Menu aria-hidden="true" className="size-5" />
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
                  <X aria-hidden="true" className="size-5" />
                  <span className="sr-only">Fermer</span>
                </SheetClose>
              </SheetHeader>

              <nav aria-label="Principale" className="px-4">
                <ul>
                  {services.map(({ href, label, icon: Icone }) => (
                    <li key={href} className="border-b py-1">
                      <Link
                        href={href}
                        onClick={fermerMenu}
                        aria-current={
                          estActif(pathname, href) ? "page" : undefined
                        }
                        className={ligneMenu}
                      >
                        <Icone aria-hidden="true" className={iconeLigne} />
                        {label}
                      </Link>
                    </li>
                  ))}
                  <li className="border-b py-1">
                    <Link
                      href={HREF_CATALOGUE_FORD}
                      onClick={fermerMenu}
                      aria-current={fordActif ? "page" : undefined}
                      className={ligneMenu}
                    >
                      <Car aria-hidden="true" className={iconeLigne} />
                      Catalogue FORD <PastillePro />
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

              {/* La boutique, en bas du menu : de quoi appeler sans chercher. */}
              <div className="mt-auto space-y-3 border-t bg-muted/40 p-4">
                <StatutOuverture variante="clair" />
                <a
                  href={`tel:${telephone}`}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-primary text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <Phone aria-hidden="true" className="size-4" />
                  <span>
                    Appeler le{" "}
                    <span className="tabular-nums">{telephoneAffiche}</span>
                  </span>
                </a>
                <LienBouton
                  href={HREF_CONTACT}
                  onClick={() => {
                    fermerMenu();
                    descendreAuContact();
                  }}
                  variant="outline"
                  className="h-11 w-full"
                >
                  <Mail aria-hidden="true" className="size-4" />
                  Nous contacter
                </LienBouton>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Étage bleu : la navigation, dès md. Les services à gauche, sur la
          grille du logo ; le catalogue réservé aux pros, à droite. */}
      <div className="hidden bg-primary md:block">
        <nav
          aria-label="Principale"
          className="mx-auto h-12 max-w-6xl px-4 sm:px-6 lg:px-8"
        >
          <ul className="flex h-full items-stretch gap-4 lg:gap-8">
            {services.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={estActif(pathname, href) ? "page" : undefined}
                  className={onglet}
                >
                  {label}
                </Link>
              </li>
            ))}
            <li className="ml-auto">
              <Link
                href={HREF_CATALOGUE_FORD}
                aria-current={fordActif ? "page" : undefined}
                className={onglet}
              >
                <Car aria-hidden="true" className="size-4" />
                Catalogue FORD <PastillePro surBleu />
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      <CartSheet open={panierOuvert} onOpenChange={setPanierOuvert} />
    </header>
  );
}
