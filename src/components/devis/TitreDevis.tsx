"use client";

import { useEffect, useRef, type ReactNode } from "react";

// Titre de la page. Quand le statut change sans rechargement (le client vient
// de refuser le devis), le focus y est placé : le lecteur d'écran annonce le
// nouvel état, et le clavier repart du haut de la page au lieu du <body>.
export function TitreDevis({
  statut,
  children,
}: {
  statut: string;
  children: ReactNode;
}) {
  const titreRef = useRef<HTMLHeadingElement>(null);
  const statutAffiche = useRef(statut);

  useEffect(() => {
    if (statut === statutAffiche.current) return;
    statutAffiche.current = statut;
    titreRef.current?.focus();
  }, [statut]);

  return (
    <h1
      ref={titreRef}
      tabIndex={-1}
      className="text-2xl font-bold tracking-tight text-balance outline-none sm:text-3xl"
    >
      {children}
    </h1>
  );
}
