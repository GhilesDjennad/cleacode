import { Check } from "lucide-react";
import type { Etape, EtatEtape } from "@/lib/devis/suivi";
import { cn } from "@/lib/utils";

// Ce que le lecteur d'écran entend après le libellé ; à l'écran, le rond et
// la couleur du texte le montrent.
const ETAT_LU: Record<EtatEtape, string> = {
  faite: "terminée",
  "en-cours": "étape en cours",
  "a-venir": "à venir",
};

const classesLibelle: Record<EtatEtape, string> = {
  faite: "font-medium text-foreground",
  "en-cours": "font-semibold text-primary",
  "a-venir": "text-muted-foreground",
};

// Frise d'avancement : quatre étapes sur une ligne, même sur mobile, pour
// que le contenu de l'étape en cours reste haut dans la page.
export function EtapesDevis({ etapes }: { etapes: Etape[] }) {
  return (
    <ol
      role="list"
      aria-label="Avancement de votre demande"
      className="mt-8 grid grid-cols-4"
    >
      {etapes.map((etape, rang) => {
        const suivante = etapes[rang + 1];
        return (
          <li
            key={rang}
            aria-current={etape.etat === "en-cours" ? "step" : undefined}
            className="flex flex-col gap-2"
          >
            <div className="flex items-center">
              <Rond etat={etape.etat} />
              {/* Trait vers l'étape suivante : plein si on l'a atteinte */}
              {suivante && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "mx-2 h-0.5 flex-1 rounded-full",
                    suivante.etat === "a-venir"
                      ? "bg-muted-foreground/25"
                      : "bg-primary",
                  )}
                />
              )}
            </div>
            <p
              className={cn(
                "pr-2 text-xs leading-snug text-balance sm:text-sm",
                classesLibelle[etape.etat],
              )}
            >
              {etape.libelle}
              <span className="sr-only">, {ETAT_LU[etape.etat]}</span>
              {etape.date && (
                <span className="mt-0.5 block text-xs font-normal text-muted-foreground tabular-nums">
                  <span className="sr-only"> le </span>
                  {etape.date}
                </span>
              )}
            </p>
          </li>
        );
      })}
    </ol>
  );
}

function Rond({ etat }: { etat: EtatEtape }) {
  if (etat === "faite") {
    return (
      <span
        aria-hidden="true"
        className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"
      >
        <Check className="size-3.5" strokeWidth={3} />
      </span>
    );
  }
  if (etat === "en-cours") {
    return (
      <span
        aria-hidden="true"
        className="flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-primary bg-card ring-4 ring-primary/15"
      >
        <span className="size-2 rounded-full bg-primary" />
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className="size-6 shrink-0 rounded-full border-2 border-muted-foreground/35 bg-card"
    />
  );
}
