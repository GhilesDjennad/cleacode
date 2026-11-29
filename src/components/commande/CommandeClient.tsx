"use client";

import { useSyncExternalStore } from "react";
import { CircleAlert, ShoppingCart } from "lucide-react";
import { FormulaireCommande } from "@/components/commande/FormulaireCommande";
import { LienBouton } from "@/components/commun/LienBouton";
import { useCart } from "@/lib/catalogue/CartContext";

// Le panier vit dans le navigateur : au rendu serveur et pendant
// l'hydratation, on ne sait pas encore s'il est vide.
const ignorerAbonnement = () => () => {};
const surLeNavigateur = () => true;
const surLeServeur = () => false;

// Page « Finaliser ma commande » : coordonnées, récapitulatif et paiement.
export function CommandeClient({
  paiementAnnule,
}: {
  paiementAnnule: boolean;
}) {
  const hydrate = useSyncExternalStore(
    ignorerAbonnement,
    surLeNavigateur,
    surLeServeur,
  );
  const { lignes } = useCart();

  if (hydrate && lignes.length === 0) return <PanierVide />;

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight text-balance sm:text-3xl">
        Finaliser ma commande
      </h1>
      <p className="mt-3 max-w-2xl text-pretty text-muted-foreground sm:text-lg">
        Vos coordonnées, puis le paiement par carte sur la page sécurisée de
        Stripe.
      </p>

      {paiementAnnule && (
        <div className="mt-6 flex max-w-2xl gap-3 rounded-xl border border-warning/40 bg-warning/10 p-4 text-sm">
          <CircleAlert
            aria-hidden="true"
            className="mt-0.5 size-5 shrink-0 text-warning"
          />
          <p className="text-pretty">
            <strong className="font-semibold">Paiement annulé.</strong> Vous
            n&apos;avez pas été débité et votre panier est conservé&nbsp;: vous
            pouvez réessayer quand vous voulez.
          </p>
        </div>
      )}

      {hydrate ? <FormulaireCommande /> : <Squelette />}
    </>
  );
}

function PanierVide() {
  return (
    <div className="max-w-xl">
      <span
        aria-hidden="true"
        className="mb-5 flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary"
      >
        <ShoppingCart className="size-6" />
      </span>
      <h1 className="text-2xl font-bold tracking-tight text-balance sm:text-3xl">
        Votre panier est vide
      </h1>
      <p className="mt-3 text-pretty text-muted-foreground sm:text-lg">
        Choisissez une clé dans le catalogue, puis revenez ici pour la payer.
      </p>
      <LienBouton
        href="/cles-brevetees/catalogue"
        size="lg"
        className="mt-8 h-11 w-full px-5 text-base sm:w-fit motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.97]"
      >
        Voir le catalogue des clés brevetées
      </LienBouton>
    </div>
  );
}

// Le temps de lire le panier : la place du formulaire et du récapitulatif,
// pour que la page ne saute pas à l'affichage.
function Squelette() {
  return (
    <div
      aria-hidden="true"
      className="mt-8 grid grid-cols-[minmax(0,1fr)] items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] lg:gap-10"
    >
      <div className="-mx-4 h-[48rem] border-y bg-card sm:mx-0 sm:rounded-2xl sm:border" />
      <div className="-mx-4 h-[40rem] bg-primary sm:mx-0 sm:rounded-2xl" />
    </div>
  );
}
