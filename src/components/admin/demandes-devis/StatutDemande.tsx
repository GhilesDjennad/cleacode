import {
  CircleCheck,
  CircleX,
  Clock,
  Hourglass,
  ReceiptEuro,
  RotateCcw,
  type LucideIcon,
} from "lucide-react";
import type { DemandeAdmin } from "@/lib/admin/affichageDemandes";
import { cn } from "@/lib/utils";

type Apparence = { libelle: string; icone: LucideIcon; classes: string };

// Le libellé dit où en est la demande, la couleur aide à la repérer : ambre
// pour ce qui vous attend, bleu pour ce qui attend le client, vert pour ce qui
// est prêt, gris pour ce qui est clos. Mêmes libellés que les onglets.
const STATUTS: Record<DemandeAdmin["statut"], Apparence> = {
  nouvelle: {
    libelle: "À chiffrer",
    icone: ReceiptEuro,
    classes: "bg-warning/10 text-warning ring-warning/25",
  },
  payee: {
    libelle: "À préparer",
    icone: Clock,
    classes: "bg-warning/10 text-warning ring-warning/25",
  },
  devis_envoye: {
    libelle: "Devis envoyé",
    icone: Hourglass,
    classes: "bg-primary/8 text-primary ring-primary/20",
  },
  prete: {
    libelle: "Prête",
    icone: CircleCheck,
    classes: "bg-success/10 text-success ring-success/25",
  },
  refusee: {
    libelle: "Refusée",
    icone: CircleX,
    classes: "bg-muted text-muted-foreground ring-border",
  },
  remboursee: {
    libelle: "Remboursée",
    icone: RotateCcw,
    classes: "bg-muted text-muted-foreground ring-border",
  },
};

// Un statut inattendu en base s'affiche tel quel, sans casser la page
const INCONNU: Omit<Apparence, "libelle"> = {
  icone: Clock,
  classes: "bg-muted text-muted-foreground ring-border",
};

function apparence(statut: DemandeAdmin["statut"]): Apparence {
  return STATUTS[statut] ?? { ...INCONNU, libelle: statut };
}

export function StatutDemande({
  statut,
  className,
}: {
  statut: DemandeAdmin["statut"];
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
