import {
  CircleCheck,
  Clock,
  Hourglass,
  RotateCcw,
  type LucideIcon,
} from "lucide-react";
import type { Commande } from "@/lib/types/commande";
import { cn } from "@/lib/utils";

type Apparence = { libelle: string; icone: LucideIcon; classes: string };

// Le libellé dit où en est la commande, la couleur et l'icône aident à la
// repérer : ambre pour le travail en attente, vert pour ce qui est prêt, gris
// pour le reste. Mêmes libellés que les onglets de la liste.
const STATUTS: Record<Commande["statut"], Apparence> = {
  payee: {
    libelle: "À préparer",
    icone: Clock,
    classes: "bg-warning/10 text-warning ring-warning/25",
  },
  prete: {
    libelle: "Prête",
    icone: CircleCheck,
    classes: "bg-success/10 text-success ring-success/25",
  },
  remboursee: {
    libelle: "Remboursée",
    icone: RotateCcw,
    classes: "bg-muted text-muted-foreground ring-border",
  },
  en_attente: {
    libelle: "Non payée",
    icone: Hourglass,
    classes: "bg-muted text-muted-foreground ring-border",
  },
};

// Un statut inattendu en base s'affiche tel quel, sans casser la page
const INCONNU: Omit<Apparence, "libelle"> = {
  icone: Hourglass,
  classes: "bg-muted text-muted-foreground ring-border",
};

function apparence(statut: Commande["statut"]): Apparence {
  return STATUTS[statut] ?? { ...INCONNU, libelle: statut };
}

export function StatutCommande({
  statut,
  className,
}: {
  statut: Commande["statut"];
  className?: string;
}) {
  const { libelle, icone: Icone, classes } = apparence(statut);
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
