import { CircleCheck, Clock, type LucideIcon } from "lucide-react";
import type { EtapeFacturation } from "@/lib/admin/affichageCommandesFord";
import { cn } from "@/lib/utils";

type Apparence = { libelle: string; icone: LucideIcon; classes: string };

// L'ambre est réservé à ce qui demande une action : une commande d'un mois
// terminé, pas encore facturée. Celles du mois en cours attendent la fin du
// mois, et « Facturée » est l'état normal d'une commande passée : discrets.
const APPARENCES: Record<EtapeFacturation, Apparence> = {
  facturee: {
    libelle: "Facturée",
    icone: CircleCheck,
    classes: "bg-muted text-muted-foreground ring-border",
  },
  "fin-de-mois": {
    libelle: "À facturer",
    icone: Clock,
    classes: "bg-card text-muted-foreground ring-border",
  },
  "a-facturer": {
    libelle: "À facturer",
    icone: Clock,
    classes: "bg-warning/10 text-warning ring-warning/25",
  },
};

export function EtatFacturation({
  etape,
  className,
}: {
  etape: EtapeFacturation;
  className?: string;
}) {
  const { libelle, icone: Icone, classes } = APPARENCES[etape];
  return (
    <span
      className={cn(
        "inline-flex w-fit shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset",
        classes,
        className,
      )}
    >
      <Icone className="size-3.5" aria-hidden="true" />
      {libelle}
    </span>
  );
}

type PropsBilan = {
  // Les commandes du mois qui n'ont pas encore de facture
  aFacturer: number;
  // Le mois n'est pas terminé : sa facturation viendra à la fin
  enCours: boolean;
};

// L'état d'un mois : tout est facturé, facturation en fin de mois, ou combien
// de commandes restent à facturer
export function BilanFacturation({ aFacturer, enCours }: PropsBilan) {
  if (aFacturer > 0 && !enCours) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap text-warning">
        <Clock className="size-3.5" aria-hidden="true" />
        {aFacturer.toLocaleString("fr-FR")} à facturer
      </span>
    );
  }
  const Icone = aFacturer > 0 ? Clock : CircleCheck;
  return (
    <span className="inline-flex items-center gap-1 text-xs whitespace-nowrap text-muted-foreground">
      <Icone className="size-3.5" aria-hidden="true" />
      {aFacturer > 0 ? "En fin de mois" : "Tout est facturé"}
    </span>
  );
}
