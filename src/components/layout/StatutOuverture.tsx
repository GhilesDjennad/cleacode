"use client";

import { useEffect, useState } from "react";
import { estOuvert, LIBELLE_HORAIRES } from "@/lib/horaires";

// Puce « Ouvert / Fermé » pour les surfaces sombres (carte du héros, sections marine).
// Le vert et le rouge sont les seules couleurs en dur : famille « statuts sur fond sombre ».
export function StatutOuverture() {
  const [ouvert, setOuvert] = useState<boolean | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture de l'heure au chargement : le serveur ne connaît pas l'instant du visiteur, on évite ainsi l'erreur d'hydratation SSR/client
    setOuvert(estOuvert());
  }, []);

  if (ouvert === null) return null;

  return (
    <p className="w-fit rounded bg-black/25 px-2 py-1 text-xs font-semibold uppercase tracking-widest">
      <span className={ouvert ? "text-green-400" : "text-red-400"}>
        {ouvert ? "Ouvert" : "Fermé"}
      </span>
      <span className="text-primary-foreground/60">{` : ${LIBELLE_HORAIRES}`}</span>
    </p>
  );
}
