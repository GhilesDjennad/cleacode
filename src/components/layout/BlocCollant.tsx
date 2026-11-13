"use client";

import { useEffect, useRef, type ReactNode } from "react";

// Bloc collant en haut de la page (bannière d'annonce + en-tête). Sa hauteur
// varie : texte de la bannière, retours à la ligne selon la largeur, bannière
// absente, sous-barre visible dès md. On la publie dans --hauteur-collant pour
// que scroll-padding-top (globals.css) suive toujours le bas du bloc.
export function BlocCollant({ children }: { children: ReactNode }) {
  const bloc = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = bloc.current;
    if (!element) return;
    const racine = document.documentElement;

    const publier = () => {
      racine.style.setProperty(
        "--hauteur-collant",
        `${element.getBoundingClientRect().height}px`,
      );
    };

    publier();
    const observateur = new ResizeObserver(publier);
    observateur.observe(element);

    return () => {
      observateur.disconnect();
      racine.style.removeProperty("--hauteur-collant");
    };
  }, []);

  return (
    <div ref={bloc} className="sticky top-0 z-50">
      {children}
    </div>
  );
}
