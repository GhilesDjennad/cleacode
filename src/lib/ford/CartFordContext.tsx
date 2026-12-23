"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import type { CleFord } from "@/lib/types/cle-ford";
import { type CartFordLine, getLigneFordId } from "@/lib/ford/cartFordLignes";
import { createClient } from "@/lib/supabase/client";

export { type CartFordLine, getLigneFordId };

type CartFordContextValue = {
  lignes: CartFordLine[];
  ajouter: (cleFord: CleFord, quantite?: number) => void;
  modifierQuantite: (ligneId: string, quantite: number) => void;
  actualiser: (prixActuels: Record<string, number>) => void;
  supprimer: (ligneId: string) => void;
  nombreArticles: number;
  total: number;
  vider: () => void;
};

const CartFordContext = createContext<CartFordContextValue | null>(null);
const CLE_STOCKAGE = "cleacode-panier-ford";

export function CartFordProvider({ children }: { children: ReactNode }) {
  const [lignes, setLignes] = useState<CartFordLine[]>([]);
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

  useEffect(() => {
    const supabase = createClient();
    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        setLignes([]);
        localStorage.removeItem(CLE_STOCKAGE);
      }
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  function ajouter(cleFord: CleFord, quantite = 1) {
    setLignes((prev) => {
      const existante = prev.find((l) => l.produit.id === cleFord.id);
      if (existante) {
        return prev.map((l) =>
          l.produit.id === cleFord.id
            ? // cleFord vient du catalogue : son prix est le plus récent
              { produit: cleFord, quantite: l.quantite + quantite }
            : l,
        );
      }
      return [...prev, { produit: cleFord, quantite }];
    });
  }

  function modifierQuantite(ligneId: string, quantite: number) {
    setLignes((prev) =>
      prev.map((l) => (getLigneFordId(l) === ligneId ? { ...l, quantite } : l)),
    );
  }

  // Prix relus par le serveur à l'envoi, par identifiant de clé : une clé
  // absente n'est plus au catalogue
  function actualiser(prixActuels: Record<string, number>) {
    setLignes((prev) =>
      prev.map((l) => {
        const prix = prixActuels[l.produit.id];
        return prix === undefined
          ? { ...l, indisponible: true }
          : { produit: { ...l.produit, prix }, quantite: l.quantite };
      }),
    );
  }

  function supprimer(ligneId: string) {
    setLignes((prev) => prev.filter((l) => getLigneFordId(l) !== ligneId));
  }

  function vider() {
    setLignes([]);
    localStorage.removeItem(CLE_STOCKAGE);
  }

  const nombreArticles = lignes.length;
  const total = lignes.reduce(
    (sum, l) => (l.indisponible ? sum : sum + l.produit.prix * l.quantite),
    0,
  );

  return (
    <CartFordContext.Provider
      value={{
        lignes,
        ajouter,
        modifierQuantite,
        actualiser,
        supprimer,
        vider,
        nombreArticles,
        total,
      }}
    >
      {children}
    </CartFordContext.Provider>
  );
}

export function useCartFord() {
  const context = useContext(CartFordContext);
  if (!context) {
    throw new Error(
      "useCartFord doit être utilisé à l'intérieur d'un CartFordProvider",
    );
  }
  return context;
}
