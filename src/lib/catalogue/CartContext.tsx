"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import type { CleBrevetee } from "@/lib/types/catalogue";
import type { Telecommande } from "@/lib/types/telecommande";
import type { Badge } from "@/lib/types/badge";
import {
  type CartLine,
  getLigneId,
  getLigneLibelle,
  getLigneImage,
  JustificatifsCle,
} from "@/lib/catalogue/cartLignes";

export {
  type CartLine,
  type JustificatifsCle,
  getLigneId,
  getLigneLibelle,
  getLigneImage,
};

type CartContextValue = {
  lignes: CartLine[];
  ajouterCle: (
    cle: CleBrevetee,
    quantite?: number,
    justificatifs?: JustificatifsCle,
  ) => void;
  ajouterTelecommande: (telecommande: Telecommande, quantite?: number) => void;
  ajouterBadge: (badge: Badge, quantite?: number) => void;
  modifierQuantite: (ligneId: string, quantite: number) => void;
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
            ? { ...l, quantite: l.quantite + nouvelleLigne.quantite }
            : l,
        );
      }
      return [...prev, nouvelleLigne];
    });
  }

  function ajouterCle(
    cle: CleBrevetee,
    quantite = 1,
    justificatifs?: JustificatifsCle,
  ) {
    ajouterLigne({ type: "cle", produit: cle, quantite, justificatifs });
  }

  function ajouterTelecommande(telecommande: Telecommande, quantite = 1) {
    ajouterLigne({ type: "telecommande", produit: telecommande, quantite });
  }

  function ajouterBadge(badge: Badge, quantite = 1) {
    ajouterLigne({ type: "badge", produit: badge, quantite });
  }

  function modifierQuantite(ligneId: string, quantite: number) {
    setLignes((prev) =>
      prev.map((l) => (getLigneId(l) === ligneId ? { ...l, quantite } : l)),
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
  const total = lignes.reduce((sum, l) => sum + l.produit.prix * l.quantite, 0);

  return (
    <CartContext.Provider
      value={{
        lignes,
        ajouterCle,
        ajouterTelecommande,
        ajouterBadge,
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
