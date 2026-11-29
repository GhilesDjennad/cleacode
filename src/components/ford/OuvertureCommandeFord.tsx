"use client";

import { createContext, use, useMemo, useState, type ReactNode } from "react";

// Le panneau de la commande s'ouvre depuis plusieurs endroits de l'espace
// FORD : le bouton de l'en-tête, et « Voir la commande » sur la fiche d'une
// clé. Il n'existe qu'une fois, dans le layout.
type OuvertureCommande = {
  ouvert: boolean;
  ouvrir: () => void;
  changer: (ouvert: boolean) => void;
};

const ContexteOuverture = createContext<OuvertureCommande | null>(null);

export function OuvertureCommandeProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [ouvert, setOuvert] = useState(false);
  const valeur = useMemo(
    () => ({ ouvert, ouvrir: () => setOuvert(true), changer: setOuvert }),
    [ouvert],
  );
  return <ContexteOuverture value={valeur}>{children}</ContexteOuverture>;
}

export function useOuvertureCommande() {
  const contexte = use(ContexteOuverture);
  if (!contexte) {
    throw new Error(
      "useOuvertureCommande doit être utilisé dans un OuvertureCommandeProvider",
    );
  }
  return contexte;
}
