"use client";

import Image from "next/image";
import Link from "next/link";
import { Phone, ShoppingCart } from "lucide-react";
import { AccesProMenu } from "@/components/acces-pro/AccesProMenu";
import { useOuvertureCommande } from "@/components/ford/OuvertureCommandeFord";
import { useClientConnecte } from "@/hooks/useClientConnecte";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { useCartFord } from "@/lib/ford/CartFordContext";
import { ADRESSE_CATALOGUE_FORD } from "@/lib/ford/retourCatalogueFord";

const { telephone, telephoneAffiche } = CONTACT_BOUTIQUE;

export function HeaderFord() {
  const { client, chargement } = useClientConnecte();
  // Sous « Espace pro FORD » : le compte connecté, ou ce que l'espace demande
  const sousTitre = chargement
    ? null
    : client
      ? client.nomSociete || client.numeroClient
      : "Réservé aux professionnels";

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

      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        {/* min-w-0 + w-full : à 320 px le logo rétrécit au lieu de déborder */}
        <Link
          href={ADRESSE_CATALOGUE_FORD}
          className="flex min-w-0 items-center rounded-sm outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
        >
          <Image
            src="/images/logo_cleacode_no_background.svg"
            alt="Cleacode, catalogue FORD"
            width={200}
            height={44}
            loading="eager"
            className="h-auto w-full max-w-40 sm:max-w-44"
          />
        </Link>

        {/* L'espace et le compte en cours : la deuxième ligne garde sa hauteur
            pendant le chargement du compte */}
        <div className="hidden min-w-0 border-l pl-4 sm:block">
          <p className="text-sm leading-5 font-semibold">Espace pro FORD</p>
          <p className="min-h-4 truncate text-xs leading-4 text-muted-foreground">
            {sousTitre}
          </p>
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-4">
          <a
            href={`tel:${telephone}`}
            className="hidden items-center gap-2 rounded-sm text-sm font-semibold text-primary tabular-nums outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring md:flex"
          >
            <Phone aria-hidden="true" className="size-4" />
            {telephoneAffiche}
          </a>
          <AccesProMenu />
          {client?.accesFord && <BoutonCommande />}
        </div>
      </div>
    </header>
  );
}

// Sur mobile, l'icône seule (44 px) et le nombre en pastille ; dès sm, le mot
// « Commande » et le nombre à côté
function BoutonCommande() {
  const { nombreArticles } = useCartFord();
  const { ouvert, ouvrir } = useOuvertureCommande();
  const contenu =
    nombreArticles > 0
      ? `${nombreArticles} référence${nombreArticles > 1 ? "s" : ""}`
      : "vide";

  return (
    <button
      type="button"
      onClick={ouvrir}
      aria-label={`Commande, ${contenu}`}
      aria-haspopup="dialog"
      aria-expanded={ouvert}
      className="relative inline-flex size-11 items-center justify-center gap-2 rounded-md border bg-card text-sm font-medium shadow-xs transition-colors hover:border-primary/40 hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:h-10 sm:w-auto sm:px-3.5"
    >
      <ShoppingCart aria-hidden="true" className="size-5" />
      <span className="hidden sm:inline">Commande</span>
      {nombreArticles > 0 && (
        <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs font-bold text-primary-foreground tabular-nums sm:static">
          {nombreArticles}
        </span>
      )}
    </button>
  );
}
