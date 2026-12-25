"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Fermeture } from "@/lib/horaires";

const FermetureContext = createContext<Fermeture | null>(null);

// La fermeture annoncée, lue une fois par la mise en page et transmise à
// toutes les puces « Ouvert / Fermé » de la page.
export function FermetureProvider({
  fermeture,
  children,
}: {
  fermeture: Fermeture | null;
  children: ReactNode;
}) {
  return <FermetureContext value={fermeture}>{children}</FermetureContext>;
}

export function useFermeture() {
  return useContext(FermetureContext);
}
