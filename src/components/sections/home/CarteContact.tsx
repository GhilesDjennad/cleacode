"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

// Leaflet pèse lourd (script, feuille de style, tuiles) : on ne le charge que
// lorsque la carte approche de l'écran, pas dès l'ouverture de la page.
const Carte = dynamic(() => import("./Map").then((mod) => mod.Map), {
  ssr: false,
});

export function CarteContact() {
  const conteneur = useRef<HTMLDivElement>(null);
  const [proche, setProche] = useState(false);

  useEffect(() => {
    const element = conteneur.current;
    if (!element) return;

    const observateur = new IntersectionObserver(
      ([entree]) => {
        if (entree?.isIntersecting) {
          setProche(true);
          observateur.disconnect();
        }
      },
      { rootMargin: "400px" },
    );
    observateur.observe(element);
    return () => observateur.disconnect();
  }, []);

  return (
    <div ref={conteneur} className="h-80 md:h-auto md:min-h-80">
      {proche ? (
        <Carte />
      ) : (
        <div
          aria-hidden="true"
          className="size-full rounded-2xl border bg-muted"
        />
      )}
    </div>
  );
}
