"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { CleBrevetee } from "@/lib/types/catalogue";

type CartLine = {
  cle: CleBrevetee;
  quantite: number;
};

type CartContextValue = {
  lignes: CartLine[];
  ajouter: (cle: CleBrevetee) => void;
  modifierQuantite: (reference: string, quantite: number) => void;
  supprimer: (reference: string) => void;
  nombreArticles: number;
  total: number;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [lignes, setLignes] = useState<CartLine[]>([]);

  function ajouter(cle: CleBrevetee) {
    setLignes((prev) => {
      const existante = prev.find((l) => l.cle.reference === cle.reference);
      if (existante) {
        return prev.map((l) =>
          l.cle.reference === cle.reference
            ? { ...l, quantite: l.quantite + 1 }
            : l,
        );
      }
      return [...prev, { cle, quantite: 1 }];
    });
  }

  function modifierQuantite(reference: string, quantite: number) {
    setLignes((prev) =>
      prev.map((l) => (l.cle.reference === reference ? { ...l, quantite } : l)),
    );
  }

  function supprimer(reference: string) {
    setLignes((prev) => prev.filter((l) => l.cle.reference !== reference));
  }

  const nombreArticles = lignes.reduce((sum, l) => sum + l.quantite, 0);
  const total = lignes.reduce((sum, l) => sum + l.cle.prix * l.quantite, 0);

  return (
    <CartContext.Provider
      value={{
        lignes,
        ajouter,
        modifierQuantite,
        supprimer,
        nombreArticles,
        total,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error(
      "useCart doit être utilisé à l'intérieur d'un CartProvider",
    );
  }
  return context;
}

