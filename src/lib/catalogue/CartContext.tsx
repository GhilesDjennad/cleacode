"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import type { CleBrevetee } from "@/lib/types/catalogue";
import {
  type CartLine,
  type JustificatifsCle,
  getLigneDetails,
  getLigneId,
  getLigneLibelle,
  getLigneImage,
  getLignePrixUnitaire,
  getLigneSupplement,
  getLigneTotal,
  type PrixLigne,
} from "@/lib/catalogue/cartLignes";

export {
  type CartLine,
  type JustificatifsCle,
  getLigneDetails,
  getLigneId,
  getLigneLibelle,
  getLigneImage,
  getLignePrixUnitaire,
  getLigneSupplement,
};

type CartContextValue = {
  lignes: CartLine[];
  ajouterCle: (
    cle: CleBrevetee,
    prixUnitaire: number,
    quantite?: number,
    justificatifs?: JustificatifsCle,
    supplement?: number,
  ) => void;
  modifierQuantite: (ligneId: string, quantite: number) => void;
  actualiserPrix: (envoyees: CartLine[], prix: PrixLigne[]) => void;
  supprimer: (ligneId: string) => void;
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

  function ajouterLigne(nouvelleLigne: CartLine) {
    const id = getLigneId(nouvelleLigne);
    setLignes((prev) => {
      const existante = prev.find((l) => getLigneId(l) === id);
      if (existante) {
        return prev.map((l) =>
          getLigneId(l) === id
            ? // Le prix le plus récent vaut pour toute la ligne
              {
                ...nouvelleLigne,
                quantite: l.quantite + nouvelleLigne.quantite,
              }
            : l,
        );
      }
      return [...prev, nouvelleLigne];
    });
  }

  function ajouterCle(
    cle: CleBrevetee,
    prixUnitaire: number,
    quantite = 1,
    justificatifs?: JustificatifsCle,
    supplement = 0,
  ) {
    ajouterLigne({
      type: "cle",
      produit: cle,
      quantite,
      prixUnitaire,
      supplement,
      justificatifs,
    });
  }

  function modifierQuantite(ligneId: string, quantite: number) {
    setLignes((prev) =>
      prev.map((l) => (getLigneId(l) === ligneId ? { ...l, quantite } : l)),
    );
  }

  // Prix relus par le serveur au paiement, dans l'ordre des lignes envoyées
  function actualiserPrix(envoyees: CartLine[], prix: PrixLigne[]) {
    const parLigne = new Map(
      envoyees.map((l, rang) => [getLigneId(l), prix[rang]]),
    );
    setLignes((prev) =>
      prev.map((l) => ({ ...l, ...parLigne.get(getLigneId(l)) })),
    );
  }

  function supprimer(ligneId: string) {
    setLignes((prev) => prev.filter((l) => getLigneId(l) !== ligneId));
  }

  function vider() {
    setLignes([]);
    localStorage.removeItem(CLE_STOCKAGE);
  }

  const nombreArticles = lignes.length;
  const total = lignes.reduce((sum, l) => sum + getLigneTotal(l), 0);

  return (
    <CartContext.Provider
      value={{
        lignes,
        ajouterCle,
        modifierQuantite,
        actualiserPrix,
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
