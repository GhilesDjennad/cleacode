"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";
import { CircleAlert, FileText, Upload } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { TAILLE_MAX_MO } from "@/lib/fichiers/limites";
import { preparerFichier } from "@/lib/fichiers/preparerFichier";
import { cn } from "@/lib/utils";

type ChampJustificatifProps = {
  id: string;
  libelle: string;
  fichier: File | undefined;
  // Message de la vérification à l'envoi (« Ajoutez… »)
  erreur?: string;
  onChange: (fichier: File | undefined) => void;
  // Prévient le formulaire qu'une préparation est en cours (envoi bloqué)
  onPreparation: (enCours: boolean) => void;
};

const FORMAT_TAILLE = new Intl.NumberFormat("fr-FR", {
  maximumFractionDigits: 1,
});

function formaterTaille(octets: number) {
  return octets < 1024 * 1024
    ? `${FORMAT_TAILLE.format(Math.max(1, octets / 1024))} Ko`
    : `${FORMAT_TAILLE.format(octets / (1024 * 1024))} Mo`;
}

// Le vrai champ fichier reste dans la page (clavier, lecteurs d'écran), caché
// derrière une zone où l'on clique ou dépose le fichier. Une fois choisi, le
// fichier s'affiche avec son aperçu, et peut être changé ou retiré.
export function ChampJustificatif({
  id,
  libelle,
  fichier,
  erreur,
  onChange,
  onPreparation,
}: ChampJustificatifProps) {
  const champRef = useRef<HTMLInputElement>(null);
  const [enPreparation, setEnPreparation] = useState(false);
  const [refus, setRefus] = useState<string>();
  const [survol, setSurvol] = useState(false);

  const apercu = useMemo(
    () =>
      fichier?.type.startsWith("image/")
        ? URL.createObjectURL(fichier)
        : undefined,
    [fichier],
  );
  useEffect(
    () => () => {
      if (apercu) URL.revokeObjectURL(apercu);
    },
    [apercu],
  );

  // Contenu vérifié, image réduite si besoin, PDF trop lourd refusé tout de suite
  async function accueillir(brut: File | undefined) {
    if (!brut) return;
    setRefus(undefined);
    setEnPreparation(true);
    onPreparation(true);
    try {
      const resultat = await preparerFichier(brut, "photo-ou-pdf");
      if (resultat.ok) {
        onChange(resultat.fichier);
      } else {
        setRefus(resultat.message);
        onChange(undefined);
      }
    } finally {
      setEnPreparation(false);
      onPreparation(false);
      // Permet de choisir à nouveau le même fichier
      if (champRef.current) champRef.current.value = "";
    }
  }

  function choisir(evenement: ChangeEvent<HTMLInputElement>) {
    void accueillir(evenement.target.files?.[0]);
  }

  function deposer(evenement: DragEvent<HTMLElement>) {
    evenement.preventDefault();
    setSurvol(false);
    void accueillir(evenement.dataTransfer.files[0]);
  }

  function retirer() {
    setRefus(undefined);
    onChange(undefined);
    champRef.current?.focus();
  }

  const message = refus ?? erreur;
  const idTitre = `${id}-titre`;
  const idAide = `${id}-aide`;
  const idErreur = `${id}-erreur`;

  return (
    <div
      className="flex flex-col gap-2"
      onDragOver={(evenement) => {
        evenement.preventDefault();
        setSurvol(true);
      }}
      onDragLeave={() => setSurvol(false)}
      onDrop={deposer}
    >
      <p id={idTitre} className="text-sm font-medium">
        {libelle}
      </p>

      <input
        ref={champRef}
        id={id}
        type="file"
        accept=".jpg,.jpeg,.png,.pdf"
        aria-labelledby={idTitre}
        aria-describedby={[message && idErreur, idAide]
          .filter(Boolean)
          .join(" ")}
        aria-invalid={message ? true : undefined}
        onChange={choisir}
        className="peer sr-only scroll-mt-[calc(var(--hauteur-collant,7rem)+3rem)]"
      />

      {fichier && !enPreparation ? (
        <div className="flex items-center gap-3 rounded-xl border bg-background p-3 peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50">
          <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted">
            {apercu ? (
              // Aperçu local du fichier choisi : jamais envoyé tel quel ailleurs
              // eslint-disable-next-line @next/next/no-img-element
              <img src={apercu} alt="" className="size-full object-cover" />
            ) : (
              <FileText
                aria-hidden="true"
                className="size-5 text-muted-foreground"
              />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{fichier.name}</p>
            <p className="text-xs text-muted-foreground tabular-nums">
              {formaterTaille(fichier.size)}
            </p>
          </div>
          <div className="flex shrink-0 gap-1">
            <label
              htmlFor={id}
              className="cursor-pointer rounded-md px-2.5 py-2 text-sm font-medium text-primary hover:bg-muted"
            >
              Changer
            </label>
            <button
              type="button"
              onClick={retirer}
              className="rounded-md px-2.5 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              Retirer
            </button>
          </div>
        </div>
      ) : (
        <label
          htmlFor={id}
          className={cn(
            "flex min-h-28 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed px-4 py-5 text-center transition-colors peer-focus-visible:border-ring peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50 hover:border-primary/50 hover:bg-primary/5",
            survol && "border-primary bg-primary/5",
            message && "border-destructive/60",
          )}
        >
          {enPreparation ? (
            <>
              <Spinner className="size-5 text-primary" />
              <span className="text-sm text-muted-foreground">
                Préparation du fichier…
              </span>
            </>
          ) : (
            <>
              <Upload aria-hidden="true" className="size-5 text-primary" />
              <span className="text-sm font-medium text-primary">
                Choisir un fichier
              </span>
              <span className="text-xs text-muted-foreground">
                ou glissez-le ici
              </span>
            </>
          )}
        </label>
      )}

      {message && (
        <p id={idErreur} className="flex gap-1.5 text-sm text-destructive">
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {message}
        </p>
      )}
      <p id={idAide} className="text-xs text-muted-foreground">
        Photo (JPEG ou PNG) ou PDF de {TAILLE_MAX_MO}&nbsp;Mo maximum.
      </p>
      {/* Toujours présent : le choix d'un fichier est annoncé */}
      <p aria-live="polite" className="sr-only">
        {fichier ? `Fichier ajouté : ${fichier.name}` : ""}
      </p>
    </div>
  );
}
