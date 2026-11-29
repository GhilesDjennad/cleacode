"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { MapPin } from "lucide-react";

// Fond affiché tant que le plan n'est pas là : même surface, pas de saut.
function Attente({ children }: { children?: ReactNode }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-muted-foreground">
      <MapPin aria-hidden="true" className="size-8" />
      {children}
    </div>
  );
}

// Leaflet pèse lourd (script, feuille de style, tuiles) : il n'est chargé que
// lorsque le plan approche de l'écran.
const Plan = dynamic(() => import("./Map").then((mod) => mod.Map), {
  ssr: false,
  loading: () => <Attente />,
});

type Etat = "en-attente" | "sur-demande" | "affiche";

// Économiseur de données activé : le plan attend que le visiteur le demande.
function economieDeDonnees() {
  const { connection } = navigator as Navigator & {
    connection?: { saveData?: boolean };
  };
  return connection?.saveData === true;
}

export function CarteContact() {
  const conteneur = useRef<HTMLDivElement>(null);
  const [etat, setEtat] = useState<Etat>("en-attente");

  useEffect(() => {
    if (economieDeDonnees()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- préférence du navigateur, inconnue au rendu serveur
      setEtat("sur-demande");
      return;
    }
    const element = conteneur.current;
    if (!element) return;

    const observateur = new IntersectionObserver(
      ([entree]) => {
        if (entree?.isIntersecting) {
          setEtat("affiche");
          observateur.disconnect();
        }
      },
      { rootMargin: "400px" },
    );
    observateur.observe(element);
    return () => observateur.disconnect();
  }, []);

  return (
    <div
      ref={conteneur}
      role="group"
      aria-label="Plan de la boutique"
      className="relative isolate h-72 border-t bg-muted md:h-auto md:min-h-96 md:border-t-0 md:border-l"
    >
      {etat === "affiche" ? (
        <Plan />
      ) : (
        <Attente>
          {etat === "sur-demande" && (
            <button
              type="button"
              onClick={() => setEtat("affiche")}
              className="inline-flex h-9 items-center rounded-md border bg-card px-3 text-sm font-medium text-foreground transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Afficher le plan
            </button>
          )}
        </Attente>
      )}
    </div>
  );
}
