"use client";

import { useSyncExternalStore } from "react";

const nePasSuivre = () => () => {};

// Sur un réseau lent, la page s'affiche avant que React ne la prenne en main.
// Un champ contrôlé repart alors de sa valeur de départ, et ce que l'on a déjà
// tapé est effacé. À utiliser comme valeur de départ :
//   const dejaTape = useDejaTape();
//   const [email, setEmail] = useState(() => dejaTape("email"));
export function useDejaTape() {
  // Vrai seulement quand React reprend une page envoyée par le serveur : après
  // un changement de page, le champ trouvé serait celui de la page précédente
  const repriseDePage = useSyncExternalStore(
    nePasSuivre,
    () => false,
    () => true,
  );

  return (id: string) => {
    if (!repriseDePage || typeof document === "undefined") return "";
    const champ = document.getElementById(id);
    return champ instanceof HTMLInputElement ? champ.value : "";
  };
}
