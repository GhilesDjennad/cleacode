import { ReceiptText } from "lucide-react";
import { cn } from "@/lib/utils";

// Gabarit commun aux pages du catalogue FORD et à leurs squelettes de
// chargement (loading.tsx) : mêmes marges, mêmes colonnes. Rien ne bouge
// quand les clés arrivent.

export const classesPage =
  "mx-auto w-full max-w-6xl px-4 pt-8 pb-16 sm:px-6 md:pt-10 lg:px-8";

// --- Catalogue ---

// Texte fixe : affiché tel quel pendant le chargement aussi
export function EnTeteCatalogueFord() {
  return (
    <header className="max-w-2xl">
      <h1 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
        Catalogue FORD
      </h1>
      <p className="mt-3 text-pretty text-muted-foreground sm:text-lg">
        Cherchez une clé par sa référence Ford ou Cleacode, choisissez la
        quantité, puis ajoutez-la à votre commande.
      </p>
      <p className="mt-4 flex items-start gap-2 text-sm text-muted-foreground">
        <ReceiptText
          aria-hidden="true"
          className="mt-0.5 size-4 shrink-0 text-primary"
        />
        Pas de paiement en ligne : vos commandes du mois sont réunies sur une
        seule facture.
      </p>
    </header>
  );
}

export const classesRecherche = "mt-6 max-w-xl sm:mt-8";

// La ligne « 37 clés » au-dessus de la liste
export const classesLigneNombre = "mt-6 flex min-h-6 items-center sm:mt-8";

// Une carte par clé sur mobile ; dès lg, un tableau à quatre colonnes : la
// clé, ses références Ford, le prix, la commande. Chaque ligne est sa propre
// grille : le prix et la commande ont une largeur fixe pour que toutes les
// lignes tombent juste sous les intitulés.
const colonnes = "lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)_5.5rem_15rem]";

export const classesTableau = "mt-3 rounded-xl border bg-card shadow-xs";

export function IntitulesColonnes() {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "hidden gap-x-6 rounded-t-xl border-b bg-muted/50 px-5 py-2.5 text-sm font-medium text-muted-foreground lg:grid",
        colonnes,
      )}
    >
      <span>Clé</span>
      <span>Références Ford</span>
      <span className="text-right">Prix unitaire</span>
      <span>Commande</span>
    </div>
  );
}

export const classesLigne = cn(
  "grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-3 px-4 py-4 sm:px-5 lg:items-center lg:gap-x-6 lg:py-3",
  colonnes,
);

// Sur mobile : la clé et le prix sur la première ligne, puis les références,
// puis la commande
export const celluleCle = "col-start-1 row-start-1 min-w-0";
export const celluleReferences =
  "col-span-2 lg:col-span-1 lg:col-start-2 lg:row-start-1";
export const cellulePrix = "col-start-2 row-start-1 text-right lg:col-start-3";
export const celluleCommande =
  "col-span-2 lg:col-span-1 lg:col-start-4 lg:row-start-1";

// --- Fiche d'une clé ---

export const classesPageFiche =
  "mx-auto w-full max-w-6xl px-4 pt-6 pb-16 sm:px-6 md:pt-8 lg:px-8";

// La clé et sa commande d'abord, la photo ensuite : à droite dès md, en bas
// sur mobile. On vient ici pour commander une référence que l'on connaît.
export const classesGrilleFiche =
  "mt-6 grid gap-8 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:gap-10 lg:gap-14";

export const classesColonneInfos = "flex min-w-0 flex-col gap-6";

export const classesColonnePhoto = "md:sticky md:top-24 md:self-start";

// Sur mobile, une bande blanche d'un bord à l'autre ; dès sm, une carte
export const classesCarteCommande =
  "-mx-4 border-y bg-card px-4 py-6 shadow-sm sm:mx-0 sm:rounded-2xl sm:border sm:p-6";
