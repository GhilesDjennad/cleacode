"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  useId,
  useOptimistic,
  useState,
  type FormEvent,
  type MouseEvent,
} from "react";
import { CalendarDays } from "lucide-react";
import { useZonePeriode } from "@/components/admin/accueil/ZonePeriode";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ONGLETS_PERIODE,
  PERIODE_PAR_DEFAUT,
  type CodePeriode,
} from "@/lib/admin/periodes";
import { cn } from "@/lib/utils";

type Props = {
  periode: CodePeriode;
  // Valeurs de départ du formulaire « Dates » (AAAA-MM-JJ)
  debut: string;
  fin: string;
  aujourdhui: string;
};

type Erreur = { champ: "debut" | "fin"; message: string };

const onglet =
  "inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-md px-2 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-3";
const ongletActif = "bg-card text-foreground shadow-sm";
const ongletInactif = "text-muted-foreground hover:text-foreground";

// Une date qui n'existe pas (31 novembre) laisse le champ vide, comme une date
// absente : badInput fait la différence
function dateManquante(
  champ: Element | RadioNodeList | null,
  siAbsente: string,
) {
  if (!(champ instanceof HTMLInputElement) || champ.value) return null;
  return champ.validity.badInput
    ? "Cette date est incomplète ou n'existe pas."
    : siAbsente;
}

// Onglets Semaine, Mois, Année, Tout, et dates au choix. La période vit dans
// l'adresse (?periode=…) : elle se partage et suit le bouton Retour.
export function ChoixPeriode({ periode, debut, fin, aujourdhui }: Props) {
  const router = useRouter();
  const chemin = usePathname();
  const { demarrer } = useZonePeriode();
  // L'onglet choisi s'allume tout de suite, avant l'arrivée des chiffres
  const [periodeAffichee, afficherPeriode] = useOptimistic(periode);
  const [datesOuvertes, setDatesOuvertes] = useState(
    periode === "personnalisee",
  );
  const [erreur, setErreur] = useState<Erreur | null>(null);
  const id = useId();

  function adresse(code: CodePeriode, dates?: { debut: string; fin: string }) {
    if (code === PERIODE_PAR_DEFAUT) return chemin;
    return `${chemin}?${new URLSearchParams({ periode: code, ...dates })}`;
  }

  function aller(code: CodePeriode, href: string) {
    demarrer(() => {
      afficherPeriode(code);
      router.push(href, { scroll: false });
    });
  }

  function choisirOnglet(
    evenement: MouseEvent<HTMLAnchorElement>,
    code: CodePeriode,
  ) {
    // Ctrl ou Cmd-clic, clic du milieu : le lien s'ouvre ailleurs, normalement
    const autreOnglet =
      evenement.button !== 0 ||
      evenement.metaKey ||
      evenement.ctrlKey ||
      evenement.shiftKey ||
      evenement.altKey;
    if (autreOnglet) return;
    evenement.preventDefault();
    setDatesOuvertes(false);
    setErreur(null);
    if (code !== periodeAffichee) aller(code, adresse(code));
  }

  function afficherDates(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    const { elements } = evenement.currentTarget;
    const champs = new FormData(evenement.currentTarget);
    const du = String(champs.get("debut") ?? "");
    const au = String(champs.get("fin") ?? "");
    const sansDebut = dateManquante(
      elements.namedItem("debut"),
      "Choisissez la date de début.",
    );
    const sansFin = dateManquante(
      elements.namedItem("fin"),
      "Choisissez la date de fin.",
    );
    const probleme: Erreur | null = sansDebut
      ? { champ: "debut", message: sansDebut }
      : sansFin
        ? { champ: "fin", message: sansFin }
        : du > au
          ? {
              champ: "fin",
              message: "La date de fin doit suivre la date de début.",
            }
          : null;
    setErreur(probleme);
    if (probleme) {
      document.getElementById(`${id}-${probleme.champ}`)?.focus();
      return;
    }
    aller("personnalisee", adresse("personnalisee", { debut: du, fin: au }));
  }

  const decrirePar = (champ: Erreur["champ"]) =>
    erreur?.champ === champ ? `${id}-erreur` : undefined;

  return (
    <div className="flex flex-col gap-3 @xl/accueil:items-end">
      <nav aria-label="Période">
        <ul className="flex gap-0.5 rounded-lg bg-muted p-1">
          {ONGLETS_PERIODE.map(({ code, libelle }) => {
            const actif = periodeAffichee === code;
            return (
              <li key={code} className="flex flex-auto">
                <Link
                  href={adresse(code)}
                  aria-current={actif ? "true" : undefined}
                  onClick={(evenement: MouseEvent<HTMLAnchorElement>) =>
                    choisirOnglet(evenement, code)
                  }
                  className={cn(onglet, actif ? ongletActif : ongletInactif)}
                >
                  {libelle}
                </Link>
              </li>
            );
          })}
          <li className="flex flex-auto">
            <button
              type="button"
              aria-expanded={datesOuvertes}
              aria-controls={`${id}-dates`}
              onClick={() => {
                setDatesOuvertes((ouvertes) => !ouvertes);
                setErreur(null);
              }}
              className={cn(
                onglet,
                periodeAffichee === "personnalisee"
                  ? ongletActif
                  : ongletInactif,
              )}
            >
              <CalendarDays
                className="hidden size-4 sm:block"
                aria-hidden="true"
              />
              Dates
            </button>
          </li>
        </ul>
      </nav>

      {datesOuvertes && (
        <form
          id={`${id}-dates`}
          key={`${debut}-${fin}`}
          noValidate
          onSubmit={afficherDates}
          className="flex w-full flex-wrap items-end gap-3 rounded-lg border bg-card p-3 @xl/accueil:w-auto"
        >
          <div className="flex min-w-36 flex-1 flex-col gap-1.5">
            <Label htmlFor={`${id}-debut`}>Du</Label>
            <Input
              id={`${id}-debut`}
              name="debut"
              type="date"
              defaultValue={debut}
              max={aujourdhui}
              aria-invalid={erreur?.champ === "debut" || undefined}
              aria-describedby={decrirePar("debut")}
              className="h-10"
            />
          </div>
          <div className="flex min-w-36 flex-1 flex-col gap-1.5">
            <Label htmlFor={`${id}-fin`}>Au</Label>
            <Input
              id={`${id}-fin`}
              name="fin"
              type="date"
              defaultValue={fin}
              max={aujourdhui}
              aria-invalid={erreur?.champ === "fin" || undefined}
              aria-describedby={decrirePar("fin")}
              className="h-10"
            />
          </div>
          <Button type="submit" className="h-10 px-4">
            Afficher
          </Button>
          {erreur && (
            <p
              id={`${id}-erreur`}
              className="basis-full text-sm text-destructive"
            >
              {erreur.message}
            </p>
          )}
        </form>
      )}
    </div>
  );
}
