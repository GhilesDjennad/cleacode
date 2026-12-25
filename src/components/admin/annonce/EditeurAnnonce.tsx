"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import {
  CircleAlert,
  Eye,
  EyeOff,
  Save,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import { ApercuBandeau } from "@/components/admin/annonce/ApercuBandeau";
import { MessageErreur } from "@/components/commun/MessageErreur";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { enregistrerAnnonce } from "@/lib/annonce/actions";
import {
  LIMITE_ANNONCE,
  caracteresEnTrop,
  longueurMessage,
  normaliserMessage,
  phraseFermeture,
  problemeAnnonce,
  problemeFermeture,
  type ProblemeFermeture,
} from "@/lib/annonce/regles";
import type { AnnonceSite } from "@/lib/types/annonce";
import { cn } from "@/lib/utils";

// Pas d'interrupteur à valider ensuite : chaque bouton fait ce qu'il dit,
// tout de suite (publier, mettre à jour, retirer).
type Action = "publier" | "mettre-a-jour" | "retirer";

const ACTIONS: Record<
  Action,
  { libelle: string; icone: LucideIcon; reussite: string }
> = {
  publier: {
    libelle: "Publier sur le site",
    icone: Eye,
    reussite: "Annonce publiée sur le site.",
  },
  "mettre-a-jour": {
    libelle: "Mettre à jour l'annonce",
    icone: Save,
    reussite: "Annonce mise à jour sur le site.",
  },
  retirer: {
    libelle: "Retirer du site",
    icone: EyeOff,
    reussite:
      "Annonce retirée du site. Son message est gardé pour la prochaine fois.",
  },
};

const MSG_HORS_LIGNE =
  "L'annonce n'a pas pu être enregistrée. Vérifiez votre connexion internet, puis réessayez.";

const ID_CHAMP = "message-annonce";
const ID_DATES = "fermeture-annonce";

const pluriel = (nombre: number, mot: string) =>
  `${nombre} ${mot}${nombre > 1 ? "s" : ""}`;

// Ce que lit un lecteur d'écran une fois la frappe arrêtée
function phraseCompteur(message: string) {
  const enTrop = caracteresEnTrop(message);
  if (enTrop > 0) return `${pluriel(enTrop, "caractère")} en trop.`;
  return `Il reste ${pluriel(LIMITE_ANNONCE - longueurMessage(message), "caractère")}.`;
}

// Une annonce telle qu'on la saisit : des champs vides, jamais « null »
function versSaisie({ actif, message, fermeDu, fermeAu }: AnnonceSite) {
  return {
    actif,
    message: message ?? "",
    fermeDu: fermeDu ?? "",
    fermeAu: fermeAu ?? "",
  };
}

export function EditeurAnnonce({ annonce }: { annonce: AnnonceSite }) {
  // Ce qui est enregistré (donc ce que montre le site) et la saisie en cours
  const [enregistree, setEnregistree] = useState(() => versSaisie(annonce));
  const [brouillon, setBrouillon] = useState(enregistree.message);
  const [du, setDu] = useState(enregistree.fermeDu);
  const [dernierJour, setDernierJour] = useState(enregistree.fermeAu);
  const [enCours, setEnCours] = useState<Action | null>(null);
  const [erreurChamp, setErreurChamp] = useState<string | null>(null);
  const [erreurDates, setErreurDates] = useState<ProblemeFermeture | null>(
    null,
  );
  const [erreurEnvoi, setErreurEnvoi] = useState<string | null>(null);
  const [compteurLu, setCompteurLu] = useState("");

  const champRef = useRef<HTMLTextAreaElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const minuteurRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Après une action réussie, son bouton peut disparaître : le focus va au
  // premier bouton restant
  const refocaliser = useRef(false);

  const message = normaliserMessage(brouillon);
  // Sans dernier jour : fermé un seul jour
  const au = dernierJour || du;
  const modifie =
    message !== enregistree.message ||
    du !== enregistree.fermeDu ||
    au !== enregistree.fermeAu;
  const enLigne = enregistree.actif;
  const enTrop = caracteresEnTrop(message);
  const principale: Action | null = !enLigne
    ? "publier"
    : modifie
      ? "mettre-a-jour"
      : null;

  // Quitter la page avec des modifications : le navigateur demande confirmation
  useEffect(() => {
    if (!modifie) return;
    const retenir = (evenement: BeforeUnloadEvent) =>
      evenement.preventDefault();
    window.addEventListener("beforeunload", retenir);
    return () => window.removeEventListener("beforeunload", retenir);
  }, [modifie]);

  useEffect(() => () => clearTimeout(minuteurRef.current), []);

  useEffect(() => {
    if (!refocaliser.current) return;
    refocaliser.current = false;
    actionsRef.current?.querySelector("button")?.focus();
  }, [enregistree]);

  function saisir(valeur: string) {
    setBrouillon(valeur);
    setErreurChamp(null);
    clearTimeout(minuteurRef.current);
    minuteurRef.current = setTimeout(
      () => setCompteurLu(phraseCompteur(normaliserMessage(valeur))),
      1000,
    );
  }

  function annulerModifications() {
    setBrouillon(enregistree.message);
    setDu(enregistree.fermeDu);
    setDernierJour(enregistree.fermeAu);
    setErreurChamp(null);
    setErreurDates(null);
    champRef.current?.focus();
  }

  async function executer(action: Action) {
    if (enCours) return;
    const actif = action !== "retirer";
    // Retirer ne change que l'affichage : ce qui est enregistré est gardé, et
    // une modification en cours reste dans les champs
    const saisie = actif
      ? { actif, message, fermeDu: du, fermeAu: au }
      : { ...enregistree, actif };
    const probleme = problemeAnnonce(saisie.message, actif);
    const problemeDates = problemeFermeture(
      saisie.fermeDu,
      saisie.fermeAu,
      actif,
    );
    setErreurEnvoi(null);
    if (probleme) {
      setErreurChamp(probleme);
      champRef.current?.focus();
      return;
    }

    setErreurDates(problemeDates);
    if (problemeDates) {
      document.getElementById(`${ID_DATES}-${problemeDates.champ}`)?.focus();
      return;
    }

    setEnCours(action);
    try {
      const resultat = await enregistrerAnnonce(saisie);
      if (!resultat.ok) {
        setErreurEnvoi(resultat.erreur);
        return;
      }
      const sauvee = versSaisie(resultat.annonce);
      refocaliser.current = true;
      setEnregistree(sauvee);
      if (actif) {
        setBrouillon(sauvee.message);
        setDu(sauvee.fermeDu);
        setDernierJour(sauvee.fermeAu);
      }
      toast.success(ACTIONS[action].reussite);
    } catch {
      setErreurEnvoi(MSG_HORS_LIGNE);
    } finally {
      setEnCours(null);
    }
  }

  function envoyer(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    if (principale) executer(principale);
  }

  const occupe = enCours !== null || undefined;
  const decritPar = [
    `${ID_CHAMP}-aide`,
    `${ID_CHAMP}-limite`,
    erreurChamp && `${ID_CHAMP}-erreur`,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <section
        aria-labelledby="titre-bandeau"
        className="rounded-xl border bg-card p-5 shadow-sm @lg/annonce:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="titre-bandeau" className="font-semibold">
            Bandeau d&apos;annonce
          </h2>
          <PastilleEtat enLigne={enLigne} />
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          {enLigne
            ? "Affiché en haut de toutes les pages du site."
            : "Masqué : vos visiteurs ne le voient pas."}
        </p>

        <form noValidate onSubmit={envoyer} className="mt-6">
          <div className="flex flex-col gap-2">
            <Label htmlFor={ID_CHAMP}>Message</Label>
            <p
              id={`${ID_CHAMP}-aide`}
              className="text-sm text-pretty text-muted-foreground"
            >
              Dites ce qui change et jusqu&apos;à quand. Exemple&nbsp;:
              «&nbsp;Fermeture exceptionnelle du 10 au 20&nbsp;août.&nbsp;»
            </p>
            <Textarea
              ref={champRef}
              id={ID_CHAMP}
              name="message"
              value={brouillon}
              onChange={(evenement) => saisir(evenement.target.value)}
              rows={3}
              aria-invalid={erreurChamp || enTrop > 0 ? true : undefined}
              aria-describedby={decritPar}
              className="min-h-24 text-base"
            />
            <div className="flex items-start justify-between gap-4 text-sm">
              {erreurChamp ? (
                <p
                  id={`${ID_CHAMP}-erreur`}
                  className="flex items-start gap-1.5 text-destructive"
                >
                  <CircleAlert
                    className="mt-0.5 size-4 shrink-0"
                    aria-hidden="true"
                  />
                  {erreurChamp}
                </p>
              ) : (
                <span />
              )}
              {/* Visible seulement : la limite est dans la description du
                  champ, et le décompte est lu à part (ci-dessous). Caché
                  pendant une erreur, qui donne déjà le décompte. */}
              {!erreurChamp && (
                <p
                  aria-hidden="true"
                  className={cn(
                    "shrink-0 tabular-nums",
                    enTrop > 0
                      ? "font-medium text-destructive"
                      : "text-muted-foreground",
                  )}
                >
                  {enTrop > 0
                    ? `${pluriel(enTrop, "caractère")} en trop`
                    : `${longueurMessage(message)} / ${LIMITE_ANNONCE}`}
                </p>
              )}
            </div>
            <p id={`${ID_CHAMP}-limite`} className="sr-only">
              {LIMITE_ANNONCE} caractères au maximum.
            </p>
            <p role="status" className="sr-only">
              {compteurLu}
            </p>
          </div>

          <fieldset className="mt-6">
            <legend className="text-sm leading-none font-medium">
              Fermeture de la boutique{" "}
              <span className="font-normal text-muted-foreground">
                (facultatif)
              </span>
            </legend>
            <p
              id={`${ID_DATES}-aide`}
              className="mt-2 text-sm text-pretty text-muted-foreground"
            >
              Ces jours-là, le site affiche «&nbsp;Fermé&nbsp;» à la place des
              horaires. Après le dernier jour, le bandeau disparaît tout seul.
            </p>
            <div className="mt-3 flex flex-wrap gap-3">
              <ChampJour
                id={`${ID_DATES}-du`}
                libelle="Premier jour fermé"
                valeur={du}
                changer={setDu}
                erreur={erreurDates?.champ === "du"}
                effacerErreur={() => setErreurDates(null)}
              />
              <ChampJour
                id={`${ID_DATES}-au`}
                libelle="Dernier jour fermé"
                valeur={dernierJour}
                min={du}
                changer={setDernierJour}
                erreur={erreurDates?.champ === "au"}
                effacerErreur={() => setErreurDates(null)}
              />
            </div>
            <p
              id={`${ID_DATES}-bilan`}
              role="status"
              className={cn(
                "mt-2 text-sm empty:hidden",
                erreurDates ? "text-destructive" : "text-muted-foreground",
              )}
            >
              {erreurDates
                ? erreurDates.message
                : problemeFermeture(du, au, true) === null &&
                  du !== "" &&
                  phraseFermeture(du, au)}
            </p>
          </fieldset>

          <div className="mt-6 flex flex-col gap-4 border-t pt-5">
            <div ref={actionsRef} className="flex flex-wrap items-center gap-3">
              {principale && (
                <Button
                  type="submit"
                  aria-disabled={occupe}
                  className="h-10 px-4"
                >
                  <IconeAction action={principale} enCours={enCours} />
                  {ACTIONS[principale].libelle}
                </Button>
              )}
              {modifie && (
                <Button
                  type="button"
                  variant="ghost"
                  aria-disabled={occupe}
                  onClick={() => !enCours && annulerModifications()}
                  className="h-10 px-3"
                >
                  <Undo2 aria-hidden="true" />
                  Annuler les modifications
                </Button>
              )}
              {enLigne && (
                <Button
                  type="button"
                  variant="outline"
                  aria-disabled={occupe}
                  onClick={() => executer("retirer")}
                  className="h-10 px-3"
                >
                  <IconeAction action="retirer" enCours={enCours} />
                  {ACTIONS.retirer.libelle}
                </Button>
              )}
            </div>

            {modifie && (
              <p className="flex items-start gap-2 text-sm text-muted-foreground">
                <span
                  className="mt-1.5 size-2 shrink-0 rounded-full bg-warning"
                  aria-hidden="true"
                />
                {enLigne
                  ? "Modifications non enregistrées : le site affiche toujours l'ancienne annonce."
                  : "Modifications non enregistrées."}
              </p>
            )}

            <MessageErreur message={erreurEnvoi} />
          </div>
        </form>
      </section>

      <ApercuBandeau message={message} enLigne={enLigne} modifie={modifie} />
    </>
  );
}

function ChampJour({
  id,
  libelle,
  valeur,
  min,
  changer,
  erreur,
  effacerErreur,
}: {
  id: string;
  libelle: string;
  valeur: string;
  min?: string;
  changer: (valeur: string) => void;
  erreur: boolean;
  effacerErreur: () => void;
}) {
  return (
    <div className="flex min-w-36 flex-1 flex-col gap-1.5">
      <Label htmlFor={id}>{libelle}</Label>
      <Input
        id={id}
        type="date"
        value={valeur}
        min={min || undefined}
        onChange={(evenement) => {
          changer(evenement.target.value);
          effacerErreur();
        }}
        aria-invalid={erreur || undefined}
        aria-describedby={`${ID_DATES}-aide ${ID_DATES}-bilan`}
        className="h-10"
      />
    </div>
  );
}

// L'état enregistré, pas le brouillon
function PastilleEtat({ enLigne }: { enLigne: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
        enLigne
          ? "bg-success/10 text-success"
          : "bg-muted text-muted-foreground",
      )}
    >
      <span
        className={cn(
          "size-1.5 rounded-full",
          enLigne ? "bg-success" : "bg-muted-foreground",
        )}
        aria-hidden="true"
      />
      {enLigne ? "En ligne" : "Masquée"}
    </span>
  );
}

function IconeAction({
  action,
  enCours,
}: {
  action: Action;
  enCours: Action | null;
}) {
  if (enCours === action)
    return <Spinner className="size-4" aria-hidden="true" />;
  const Icone = ACTIONS[action].icone;
  return <Icone aria-hidden="true" />;
}
