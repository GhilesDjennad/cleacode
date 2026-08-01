"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import type { CleBrevetee } from "@/lib/types/catalogue";

export type CartLine = {
  cle: CleBrevetee;
  quantite: number;
};

type CartContextValue = {
  lignes: CartLine[];
  ajouter: (cle: CleBrevetee, quantite?: number) => void;
  modifierQuantite: (reference: string, quantite: number) => void;
  supprimer: (reference: string) => void;
  nombreArticles: number;
  total: number;
  vider: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const CLE_STOCKAGE = "cleacode-panier";

export function CartProvider({ children }: { children: ReactNode }) {
  const [lignes, setLignes] = useState<CartLine[]>([]);
  const [charge, setCharge] = useState(false);

  useEffect(() => {
    const sauvegarde = localStorage.getItem(CLE_STOCKAGE);
    if (sauvegarde) {
      try {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture unique de localStorage au montage, nécessaire pour éviter un hydration mismatch
        setLignes(JSON.parse(sauvegarde));
      } catch {
        // Donnée corrompue, on ignore et on repart d'un panier vide
      }
    }
    setCharge(true);
  }, []);

  useEffect(() => {
    if (charge) {
      localStorage.setItem(CLE_STOCKAGE, JSON.stringify(lignes));
    }
  }, [lignes, charge]);

  function ajouter(cle: CleBrevetee, quantiteAAjouter = 1) {
    setLignes((prev) => {
      const existante = prev.find((l) => l.cle.reference === cle.reference);
      if (existante) {
        return prev.map((l) =>
          l.cle.reference === cle.reference
            ? { ...l, quantite: l.quantite + quantiteAAjouter }
            : l,
        );
      }
      return [...prev, { cle, quantite: quantiteAAjouter }];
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

  function vider() {
    setLignes([]);
  }

  const nombreArticles = lignes.length;
  const total = lignes.reduce((sum, l) => sum + l.cle.prix * l.quantite, 0);

  return (
    <CartContext.Provider
      value={{
        lignes,
        ajouter,
        modifierQuantite,
        supprimer,
        vider,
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
