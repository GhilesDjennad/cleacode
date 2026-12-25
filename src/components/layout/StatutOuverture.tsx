"use client";

import { useEffect, useState } from "react";
import { useFermeture } from "@/components/layout/FermetureProvider";
import { LIBELLE_HORAIRES, statutBoutique, type Statut } from "@/lib/horaires";

// Puce « Ouvert / Fermé ». Deux variantes : « sombre » (sections marine, par défaut)
// et « clair » (fond blanc ou gris clair, comme le héros).
// Le vert et le rouge sont les seules couleurs en dur : famille « statuts »,
// teintes claires (-400) sur fond sombre, teintes foncées (-800 / -700) sur fond clair.
type Props = {
  variante?: "sombre" | "clair";
  // Sous « En ce moment » : « Ouvert · ferme à 18 h ». Ailleurs, les horaires
  // de la semaine : « Ouvert : Lun-Ven, 8h à 18h », ou la fermeture annoncée :
  // « Fermé jusqu'au 20 août »
  prochain?: boolean;
};

const STYLES = {
  sombre: {
    conteneur: "bg-black/25",
    ouvert: "text-green-400",
    ferme: "text-red-400",
    horaires: "text-primary-foreground/60",
  },
  clair: {
    conteneur: "border border-primary/20 bg-primary/5",
    ouvert: "text-green-800",
    ferme: "text-red-700",
    horaires: "text-muted-foreground",
  },
} as const;

export function StatutOuverture({
  variante = "sombre",
  prochain = false,
}: Props) {
  const fermeture = useFermeture();
  const [statut, setStatut] = useState<Statut | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture de l'heure au chargement : le serveur ne connaît pas l'instant du visiteur, on évite ainsi l'erreur d'hydratation SSR/client
    setStatut(statutBoutique(new Date(), fermeture));
  }, [fermeture]);

  if (statut === null) return null;

  const styles = STYLES[variante];
  const exception = statut.exception && ` ${statut.exception}`;

  return (
    <p
      className={`w-fit rounded px-2 py-1 text-xs font-semibold uppercase tracking-widest ${styles.conteneur}`}
    >
      <span className={statut.ouvert ? styles.ouvert : styles.ferme}>
        {statut.ouvert ? "Ouvert" : "Fermé"}
      </span>
      <span className={styles.horaires}>
        {prochain
          ? ` · ${statut.prochain}`
          : (exception ?? ` : ${LIBELLE_HORAIRES}`)}
      </span>
    </p>
  );
}
