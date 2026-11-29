"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import {
  ExternalLink,
  FileText,
  KeyRound,
  Search,
  SearchX,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  AjouterAttestation,
  ModifierAttestation,
} from "@/components/admin/attestations/FenetresAttestation";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  clesConcernees,
  dateAjout,
  normaliser,
  pluriel,
} from "@/lib/admin/affichageAttestations";
import type { AttestationAvecCles } from "@/lib/admin/attestations";
import { getUrlPubliqueAttestation } from "@/lib/attestations/images";
import { cn } from "@/lib/utils";

// Quelques dizaines d'attestations au plus, chargées en une fois : la
// recherche filtre dans le navigateur, à chaque lettre.
export function ListeAttestations({
  attestations,
}: {
  attestations: AttestationAvecCles[];
}) {
  const [recherche, setRecherche] = useState("");

  if (attestations.length === 0) return <AucuneAttestation />;

  const mots = normaliser(recherche).split(/\s+/).filter(Boolean);
  const trouvees = attestations.filter((attestation) => {
    const texte = texteCherche(attestation);
    return mots.every((mot) => texte.includes(mot));
  });

  return (
    <div className="flex flex-col gap-4">
      <BarreRecherche
        recherche={recherche}
        onRecherche={setRecherche}
        resume={
          mots.length === 0 ? (
            pluriel(attestations.length, "attestation")
          ) : (
            <>
              {trouvees.length === 0
                ? "Aucune attestation"
                : pluriel(trouvees.length, "attestation")}{" "}
              pour «&nbsp;
              {recherche.trim()}&nbsp;»
            </>
          )
        }
      />
      {trouvees.length > 0 ? (
        <ul className="divide-y rounded-xl border bg-card shadow-xs">
          {trouvees.map((attestation) => (
            <LigneAttestation key={attestation.id} attestation={attestation} />
          ))}
        </ul>
      ) : (
        <EtatVide
          icone={SearchX}
          titre={
            <>
              Aucune attestation ne correspond à «&nbsp;{recherche.trim()}
              &nbsp;»
            </>
          }
        >
          <p>
            Cherchez une partie du nom, une marque ou la référence d&apos;une
            clé.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setRecherche("")}
            className="mt-4"
          >
            Effacer la recherche
          </Button>
        </EtatVide>
      )}
    </div>
  );
}

// Ce que la recherche parcourt : le nom, et les marques, modèles et
// références des clés qui la demandent (« C20AY1 » trouve l'attestation Silca)
function texteCherche(attestation: AttestationAvecCles) {
  const cles = attestation.cles.flatMap((cle) => [
    cle.marque,
    cle.modele,
    cle.reference,
  ]);
  return normaliser([attestation.nom, ...cles].join(" "));
}

type PropsRecherche = {
  recherche: string;
  onRecherche: (recherche: string) => void;
  resume: ReactNode;
};

function BarreRecherche({ recherche, onRecherche, resume }: PropsRecherche) {
  const id = useId();
  const champ = useRef<HTMLInputElement>(null);
  return (
    <div className="flex flex-col gap-3 @xl/attestations:flex-row @xl/attestations:items-center @xl/attestations:justify-between">
      <div role="search" className="relative w-full @xl/attestations:max-w-sm">
        <label htmlFor={id} className="sr-only">
          Rechercher une attestation
        </label>
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          ref={champ}
          id={id}
          type="search"
          value={recherche}
          onChange={(evenement) => onRecherche(evenement.target.value)}
          placeholder="Nom, marque ou référence de clé"
          autoComplete="off"
          spellCheck={false}
          className="h-10 bg-card pr-10 pl-9 [&::-webkit-search-cancel-button]:hidden"
        />
        {recherche ? (
          <button
            type="button"
            onClick={() => {
              onRecherche("");
              champ.current?.focus();
            }}
            className="absolute top-1/2 right-1 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            <X className="size-4" aria-hidden="true" />
            <span className="sr-only">Effacer la recherche</span>
          </button>
        ) : null}
      </div>
      <p role="status" className="text-sm text-muted-foreground">
        {resume}
      </p>
    </div>
  );
}

function LigneAttestation({
  attestation,
}: {
  attestation: AttestationAvecCles;
}) {
  const usage = clesConcernees(attestation.cles);
  return (
    // Étroit : tout s'empile sous le nom. Large : nom, date et boutons sur une rangée
    <li className="flex flex-col gap-x-6 gap-y-2 p-4 @2xl/attestations:flex-row @2xl/attestations:items-center @2xl/attestations:px-5">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <FileText className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="font-medium text-pretty">{attestation.nom}</h2>
          {/* Sans clé, aucun client ne voit l'attestation : c'est signalé */}
          <p
            className={cn(
              "mt-0.5 flex items-start gap-1.5 text-sm",
              usage ? "text-muted-foreground" : "text-warning",
            )}
          >
            <KeyRound className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            {usage
              ? `Demandée pour ${usage}`
              : "Aucune clé ne la demande pour l'instant"}
          </p>
        </div>
      </div>
      <p className="pl-13 text-xs text-muted-foreground @2xl/attestations:pl-0 @2xl/attestations:text-sm">
        Ajoutée le {dateAjout(attestation.createdAt)}
      </p>
      <div className="mt-1 flex shrink-0 flex-wrap gap-2 pl-13 @2xl/attestations:mt-0 @2xl/attestations:pl-0">
        <a
          href={getUrlPubliqueAttestation(attestation.cheminFichier)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Voir le PDF : ${attestation.nom} (nouvel onglet)`}
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          Voir le PDF
          <ExternalLink aria-hidden="true" />
        </a>
        <ModifierAttestation attestation={attestation} />
      </div>
    </li>
  );
}

function AucuneAttestation() {
  return (
    <EtatVide icone={FileText} titre="Aucune attestation pour l'instant">
      <p>
        Ajoutez le modèle PDF qu&apos;un fabricant exige pour reproduire ses
        clés&nbsp;: vos clients le téléchargeront sur la fiche des clés
        concernées.
      </p>
      <div className="mt-4">
        <AjouterAttestation />
      </div>
    </EtatVide>
  );
}

function EtatVide({
  icone: Icone,
  titre,
  children,
}: {
  icone: LucideIcon;
  titre: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed bg-card px-6 py-12 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-muted">
        <Icone className="size-5 text-muted-foreground" aria-hidden="true" />
      </span>
      <h2 className="mt-4 font-semibold text-balance">{titre}</h2>
      <div className="mt-1 flex max-w-md flex-col items-center text-sm text-pretty text-muted-foreground">
        {children}
      </div>
    </div>
  );
}
