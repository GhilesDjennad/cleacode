import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// Blocs communs aux pages légales, à placer dans une SectionLegale.

type FicheProps = {
  // Intertitre du groupe ; inutile quand la section n'en a qu'un
  titre?: string;
  children: ReactNode;
};

// Liste « libellé : valeur » (modèle de la liste récapitulative de GOV.UK) :
// une ligne par information, séparées par un filet.
export function Fiche({ titre, children }: FicheProps) {
  return (
    <div className="not-first:pt-2">
      {titre && <h3 className="pt-2 text-sm">{titre}</h3>}
      <dl className="divide-y">{children}</dl>
    </div>
  );
}

type LigneProps = {
  libelle: string;
  // Numéro (SIRET, TVA) : chiffres alignés, sélectionné en entier d'un clic
  numero?: boolean;
  children: ReactNode;
};

// Colonne des libellés : 13rem par défaut, plus étroite dans une Carte
// (--largeur-libelle), où les libellés sont courts.

export function Ligne({ libelle, numero, children }: LigneProps) {
  return (
    <div className="grid gap-0.5 py-3 sm:grid-cols-[minmax(0,var(--largeur-libelle,13rem))_minmax(0,1fr)] sm:gap-6">
      <dt className="text-sm text-muted-foreground sm:pt-0.5">{libelle}</dt>
      <dd
        className={cn(
          "font-medium text-foreground",
          numero && "tabular-nums select-all",
        )}
      >
        {children}
      </dd>
    </div>
  );
}

// Lignes sous un titre, dans un cadre : la « carte récapitulative » de GOV.UK,
// pour que plusieurs groupes qui se suivent restent faciles à distinguer.
export function Carte({
  titre,
  children,
}: {
  titre: string;
  children: ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-xl border [--largeur-libelle:8rem]">
      <h3 className="border-b bg-muted/50 px-4 py-2.5 sm:px-5">{titre}</h3>
      <dl className="divide-y px-4 sm:px-5">{children}</dl>
    </div>
  );
}

// « rue, code postal ville » : la rue sur une ligne, le reste sur la suivante,
// comme sur une enveloppe.
export function Adresse({ texte }: { texte: string }) {
  const virgule = texte.indexOf(", ");
  if (virgule === -1) return texte;
  return (
    <>
      <span className="block">{texte.slice(0, virgule)}</span>
      <span className="block">{texte.slice(virgule + 2)}</span>
    </>
  );
}

// Texte que la loi demande d'isoler dans un cadre (garanties légales…).
export function Encadre({ children }: { children: ReactNode }) {
  return (
    <div className="space-y-3 rounded-xl border-2 border-border bg-muted/40 p-5 text-sm leading-6 sm:p-6">
      {children}
    </div>
  );
}

// Passage à rédiger avant la mise en ligne : volontairement voyant, pour ne
// rien publier par erreur. Couleur ambre en dur : ce bloc doit disparaître.
export function ACompleter({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-md bg-amber-100 box-decoration-clone px-1.5 py-0.5 font-medium text-amber-950 ring-1 ring-amber-300 ring-inset">
      À compléter&nbsp;: {children}
    </span>
  );
}
