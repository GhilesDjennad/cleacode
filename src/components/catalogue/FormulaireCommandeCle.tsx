"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CircleAlert, Mail, Minus, Plus } from "lucide-react";
import { AttestationsCle } from "@/components/catalogue/AttestationsCle";
import { ChampJustificatif } from "@/components/catalogue/ChampJustificatif";
import { classesCarteCommande } from "@/components/catalogue/GabaritFiche";
import {
  MESSAGE_SANS_JETON,
  useJetonAntiRobot,
} from "@/components/commun/useJetonAntiRobot";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useDejaTape } from "@/hooks/useDejaTape";
import { listerAttestations } from "@/lib/attestations/actions";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { useCart } from "@/lib/catalogue/CartContext";
import { DOSSIER_ALTERNATIF } from "@/lib/catalogue/dossierAlternatif";
import { formaterPrix } from "@/lib/catalogue/formaterPrix";
import { uploaderJustificatif } from "@/lib/catalogue/justificatifs";
import { verifierHumain } from "@/lib/devis/actions";
import { TAILLE_MAX_MO, TAILLE_MAX_OCTETS } from "@/lib/fichiers/limites";
import type { Attestation } from "@/lib/types/attestation";
import type { CleBrevetee } from "@/lib/types/catalogue";
import { cn } from "@/lib/utils";

// Ce que la clé demande, lu dans sa colonne « prerequis »
export type Exigences = {
  numeroCle: boolean;
  carte: boolean;
  cleModele: boolean;
  supplementSiPerte: boolean;
};

// Le bouton « Ajouter au panier » existe deux fois (dans la carte sur
// ordinateur, dans la barre du bas sur mobile) : le second, hors du <form>,
// s'y rattache par cet identifiant.
const ID_FORMULAIRE = "commande-cle";

const MSG_ECHEC_ENVOI =
  "L'envoi a échoué. Vérifiez votre connexion et la taille des fichiers, puis réessayez.";

// Une erreur = l'identifiant du champ à corriger et le message à afficher
type Erreur = { id: string; message: string };

// Un champ qui reçoit le focus ne se cache pas sous l'en-tête collant
const sousEnTete = "scroll-mt-[calc(var(--hauteur-collant,7rem)+3rem)]";

// Pastille numérotée des étapes (compteur CSS : rien à renuméroter quand une
// étape n'existe pas pour cette clé)
const pastille =
  "before:inline-flex before:size-6 before:shrink-0 before:items-center before:justify-center before:rounded-full before:bg-primary/10 before:text-xs before:font-semibold before:text-primary before:content-[counter(etape)]";

type FormulaireCommandeCleProps = {
  cle: CleBrevetee;
  nomCle: string;
  prixUnitaire: number;
  estPro: boolean;
  exigences: Exigences;
  // Adresse du catalogue où revenir après l'ajout (recherche conservée)
  retour: string;
};

export function FormulaireCommandeCle({
  cle,
  nomCle,
  prixUnitaire,
  estPro,
  exigences,
  retour,
}: FormulaireCommandeCleProps) {
  const router = useRouter();
  const { ajouterCle } = useCart();
  // Anti-robot : utile seulement quand des fichiers partent avec la commande
  const antiRobot = useJetonAntiRobot();

  const dejaTape = useDejaTape();
  const [numeroCle, setNumeroCle] = useState(() => dejaTape("numero-cle"));
  const [aCarte, setACarte] = useState<boolean | null>(null);
  const [fichierCarte, setFichierCarte] = useState<File>();
  const [fichiers, setFichiers] = useState<Record<string, File>>({});
  const [quantite, setQuantite] = useState(1);
  const [preparations, setPreparations] = useState(0);
  const [envoiEnCours, setEnvoiEnCours] = useState(false);
  const [erreurs, setErreurs] = useState<Erreur[]>([]);
  const [attestations, setAttestations] = useState<Attestation[]>([]);

  const resumeRef = useRef<HTMLDivElement>(null);
  // Après un envoi refusé : le résumé des erreurs, ou le seul champ à corriger
  const cibleFocus = useRef<string | null>(null);

  const documents = DOSSIER_ALTERNATIF.filter(
    (document) => !document.proUniquement || estPro,
  );
  const attestationsDeLaCle = attestations.filter(({ id }) =>
    (cle.attestations ?? []).includes(id),
  );

  const supplement =
    exigences.carte && aCarte === false && exigences.supplementSiPerte
      ? (cle.supplementSansCarte ?? 0)
      : 0;
  const total = prixUnitaire * quantite + supplement;
  const nombreEtapes = [exigences.numeroCle, exigences.carte, true].filter(
    Boolean,
  ).length;

  useEffect(() => {
    if ((cle.attestations ?? []).length === 0) return;
    listerAttestations().then((resultat) => {
      if (resultat.success) setAttestations(resultat.attestations);
    });
  }, [cle.attestations]);

  useEffect(() => {
    const cible = cibleFocus.current;
    if (!cible) return;
    cibleFocus.current = null;
    if (cible === "resume") resumeRef.current?.focus();
    else document.getElementById(cible)?.focus();
  }, [erreurs]);

  function messageDe(id: string) {
    return erreurs.find((erreur) => erreur.id === id)?.message;
  }

  function effacerErreurs(...ids: string[]) {
    setErreurs((actuelles) =>
      actuelles.filter((erreur) => !ids.includes(erreur.id)),
    );
  }

  function suivrePreparation(enCours: boolean) {
    setPreparations((nombre) => nombre + (enCours ? 1 : -1));
  }

  function choisirCarte(valeur: boolean) {
    setACarte(valeur);
    // Changer de réponse change les fichiers demandés
    effacerErreurs(
      "carte-oui",
      "fichier-carte",
      ...documents.map(({ id }) => id),
    );
  }

  function verifier(): Erreur[] {
    const manquants: Erreur[] = [];
    if (exigences.numeroCle && numeroCle.trim() === "") {
      manquants.push({
        id: "numero-cle",
        message: "Indiquez le numéro de votre clé.",
      });
    }
    if (exigences.carte) {
      if (aCarte === null) {
        manquants.push({
          id: "carte-oui",
          message: "Indiquez si vous avez votre carte de propriété.",
        });
      } else if (aCarte && !fichierCarte) {
        manquants.push({
          id: "fichier-carte",
          message: "Ajoutez la photo ou le scan de votre carte de propriété.",
        });
      } else if (!aCarte) {
        for (const { id, label } of documents) {
          if (!fichiers[id]) {
            manquants.push({
              id,
              message: `Ajoutez le document « ${label} ».`,
            });
          }
        }
      }
    }
    return manquants;
  }

  async function envoyer(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    if (envoiEnCours) return;

    const manquants = verifier();
    if (manquants.length > 0) {
      cibleFocus.current = manquants.length > 1 ? "resume" : manquants[0].id;
      setErreurs(manquants);
      return;
    }
    setErreurs([]);

    if (preparations > 0) {
      toast.error(
        "Patientez un instant : un fichier est en cours de préparation.",
      );
      return;
    }
    const aEnvoyer = aCarte
      ? [fichierCarte]
      : documents.map(({ id }) => fichiers[id]);
    const tropLourd = aEnvoyer.find(
      (fichier) => fichier && fichier.size > TAILLE_MAX_OCTETS,
    );
    if (exigences.carte && tropLourd) {
      toast.error(
        `« ${tropLourd.name} » est trop volumineux (${TAILLE_MAX_MO} Mo maximum).`,
      );
      return;
    }

    setEnvoiEnCours(true);
    try {
      // Une clé avec carte envoie toujours des fichiers : il faut le jeton. Un
      // clic qui précède la fin de la vérification l'attend.
      if (exigences.carte) {
        const jeton =
          antiRobot.jetonDisponible() ?? (await antiRobot.attendreJeton());
        if (!jeton) {
          toast.error(MESSAGE_SANS_JETON, { duration: 15_000 });
          return;
        }
        const humain = await verifierHumain(jeton);
        // Un jeton Turnstile ne sert qu'une fois : on en redemande un
        antiRobot.renouveler();
        if (!humain.success) {
          toast.error(
            humain.message ?? "Vérification anti-robot échouée. Réessayez.",
          );
          return;
        }
      }

      let fichierCartePath: string | undefined;
      const fichiersPaths: Record<string, string> = {};

      if (aCarte === true && fichierCarte) {
        const resultat = await uploaderJustificatif(fichierCarte);
        if (!resultat.success || !resultat.chemin) {
          toast.error(
            resultat.message ?? "Erreur lors de l'envoi d'un document.",
          );
          return;
        }
        fichierCartePath = resultat.chemin;
      }

      if (aCarte === false) {
        for (const { id } of documents) {
          const fichier = fichiers[id];
          if (!fichier) continue;
          const resultat = await uploaderJustificatif(fichier);
          if (!resultat.success || !resultat.chemin) {
            toast.error(
              resultat.message ?? "Erreur lors de l'envoi d'un document.",
            );
            return;
          }
          fichiersPaths[id] = resultat.chemin;
        }
      }

      ajouterCle(
        cle,
        prixUnitaire,
        quantite,
        {
          // Affiché en capitales dans le champ : envoyé tel qu'il est vu
          numeroCle: numeroCle.trim().toUpperCase() || undefined,
          aCarte,
          fichierCartePath,
          fichiersPaths:
            Object.keys(fichiersPaths).length > 0 ? fichiersPaths : undefined,
        },
        supplement,
      );
      const succes = `${nomCle} a été ajoutée au panier.`;
      if (navigator.onLine) {
        toast.success(succes);
        router.push(retour);
      } else {
        // Hors ligne, le catalogue ne s'ouvrirait pas : le navigateur mettrait
        // sa propre page d'erreur à la place du site
        toast.success(succes, {
          description:
            "Vous semblez hors ligne. Attendez le retour du réseau pour continuer.",
          duration: 10_000,
        });
      }
    } catch (erreur) {
      // Réseau coupé, fichier refusé par la plateforme (413), erreur serveur
      console.error("Erreur ajout au panier:", erreur);
      toast.error(MSG_ECHEC_ENVOI);
    } finally {
      setEnvoiEnCours(false);
    }
  }

  return (
    <>
      <section
        aria-labelledby="titre-commande"
        className={classesCarteCommande}
      >
        <h2
          id="titre-commande"
          className="text-xl font-semibold tracking-tight"
        >
          Commander cette clé
        </h2>

        {exigences.cleModele && (
          <div className="mt-4 flex gap-3 rounded-xl border border-warning/40 bg-warning/10 p-4 text-sm">
            <Mail
              aria-hidden="true"
              className="mt-0.5 size-5 shrink-0 text-warning"
            />
            <p>
              <strong className="font-semibold">Clé modèle obligatoire.</strong>{" "}
              Pour cette clé, envoyez-nous la clé à reproduire par
              courrier&nbsp;: Cleacode, {CONTACT_BOUTIQUE.adresse}.
            </p>
          </div>
        )}

        <form
          id={ID_FORMULAIRE}
          noValidate
          onSubmit={envoyer}
          className="mt-6 flex flex-col gap-8"
        >
          {erreurs.length > 1 && (
            <div
              ref={resumeRef}
              tabIndex={-1}
              className={cn(
                "rounded-xl border border-destructive/40 bg-destructive/5 p-4 outline-none focus-visible:ring-3 focus-visible:ring-destructive/30",
                sousEnTete,
              )}
            >
              <p className="flex items-center gap-2 font-semibold text-destructive">
                <CircleAlert aria-hidden="true" className="size-5 shrink-0" />
                Il manque {erreurs.length} informations
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-7 text-sm marker:text-destructive">
                {erreurs.map(({ id, message }) => (
                  <li key={id}>
                    <a
                      href={`#${id}`}
                      onClick={(evenement) => {
                        evenement.preventDefault();
                        document.getElementById(id)?.focus();
                      }}
                      className="font-medium text-destructive underline underline-offset-4"
                    >
                      {message}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div
            className={cn(
              "flex flex-col gap-8",
              nombreEtapes > 1 && "[counter-reset:etape]",
            )}
          >
            {exigences.numeroCle && (
              <Etape>
                <TitreEtape numeroter={nombreEtapes > 1}>
                  <label htmlFor="numero-cle">Numéro de votre clé</label>
                </TitreEtape>
                <p
                  id="numero-cle-aide"
                  className="text-sm text-muted-foreground"
                >
                  Il figure sur votre carte de propriété et, souvent, sur la clé
                  elle-même.
                </p>
                <input
                  id="numero-cle"
                  value={numeroCle}
                  onChange={(evenement) => {
                    setNumeroCle(evenement.target.value);
                    effacerErreurs("numero-cle");
                  }}
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  aria-invalid={messageDe("numero-cle") ? true : undefined}
                  aria-describedby={[
                    messageDe("numero-cle") && "numero-cle-erreur",
                    "numero-cle-aide",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  className={cn(
                    "h-11 w-full max-w-xs rounded-lg border border-input bg-background px-3 text-base tracking-wide uppercase transition-[border-color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20",
                    sousEnTete,
                  )}
                />
                <MessageChamp
                  id="numero-cle-erreur"
                  message={messageDe("numero-cle")}
                />
              </Etape>
            )}

            {exigences.carte && (
              <Etape>
                <fieldset className="flex min-w-0 flex-col gap-4">
                  {/* La légende reste hors de la mise en flex du fieldset :
                      son espacement est donc porté par la légende elle-même */}
                  <legend className="mb-3">
                    <TitreEtape numeroter={nombreEtapes > 1}>
                      Carte de propriété
                    </TitreEtape>
                  </legend>
                  <p className="text-sm text-pretty text-muted-foreground">
                    Elle prouve que vous pouvez faire reproduire cette clé.
                  </p>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <ChoixCarte
                      id="carte-oui"
                      choisi={aCarte === true}
                      invalide={Boolean(messageDe("carte-oui"))}
                      onChoisir={() => choisirCarte(true)}
                      titre="J'ai ma carte"
                      description="Vous en envoyez une photo ou un scan."
                    />
                    <ChoixCarte
                      id="carte-non"
                      choisi={aCarte === false}
                      invalide={Boolean(messageDe("carte-oui"))}
                      onChoisir={() => choisirCarte(false)}
                      titre="Je n'ai pas ma carte"
                      description={
                        exigences.supplementSiPerte && cle.supplementSansCarte
                          ? `Vous envoyez des justificatifs. Supplément\u00a0: ${formaterPrix(cle.supplementSansCarte)}.`
                          : "Vous envoyez des justificatifs à la place."
                      }
                    />
                  </div>
                  <MessageChamp
                    id="carte-erreur"
                    message={messageDe("carte-oui")}
                  />

                  {aCarte === true && (
                    <ChampJustificatif
                      id="fichier-carte"
                      libelle="Photo ou scan de votre carte de propriété"
                      fichier={fichierCarte}
                      erreur={messageDe("fichier-carte")}
                      onChange={(fichier) => {
                        setFichierCarte(fichier);
                        if (fichier) effacerErreurs("fichier-carte");
                      }}
                      onPreparation={suivrePreparation}
                    />
                  )}

                  {aCarte === false && (
                    <div className="flex flex-col gap-6">
                      {attestationsDeLaCle.length > 0 && (
                        <AttestationsCle
                          attestations={attestationsDeLaCle}
                          reference={cle.reference}
                        />
                      )}
                      {documents.map(({ id, label }) => (
                        <ChampJustificatif
                          key={id}
                          id={id}
                          libelle={label}
                          fichier={fichiers[id]}
                          erreur={messageDe(id)}
                          onChange={(fichier) => {
                            setFichiers((actuels) => {
                              const suivants = { ...actuels };
                              if (fichier) suivants[id] = fichier;
                              else delete suivants[id];
                              return suivants;
                            });
                            if (fichier) effacerErreurs(id);
                          }}
                          onPreparation={suivrePreparation}
                        />
                      ))}
                    </div>
                  )}

                  {aCarte !== null && (
                    <div className="min-h-[65px]">{antiRobot.widget}</div>
                  )}
                </fieldset>
              </Etape>
            )}

            <Etape>
              <TitreEtape numeroter={nombreEtapes > 1}>
                <span id="titre-quantite">Quantité</span>
              </TitreEtape>
              <div
                role="group"
                aria-labelledby="titre-quantite"
                className="flex items-center gap-2"
              >
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Diminuer la quantité"
                  disabled={quantite <= 1}
                  onClick={() =>
                    setQuantite((nombre) => Math.max(1, nombre - 1))
                  }
                  className="size-11"
                >
                  <Minus aria-hidden="true" className="size-4" />
                </Button>
                <output
                  aria-live="polite"
                  className="w-10 text-center text-lg font-semibold tabular-nums"
                >
                  {quantite}
                </output>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Augmenter la quantité"
                  onClick={() => setQuantite((nombre) => nombre + 1)}
                  className="size-11"
                >
                  <Plus aria-hidden="true" className="size-4" />
                </Button>
              </div>
            </Etape>
          </div>

          <section aria-labelledby="titre-recapitulatif">
            <h3 id="titre-recapitulatif" className="sr-only">
              Récapitulatif
            </h3>
            <dl className="flex flex-col gap-2 rounded-xl bg-muted/60 p-4 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">
                  {nomCle} × {quantite}
                </dt>
                <dd className="tabular-nums">
                  {formaterPrix(prixUnitaire * quantite)}
                </dd>
              </div>
              {supplement > 0 && (
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">
                    Supplément sans carte de propriété
                  </dt>
                  <dd className="tabular-nums">{formaterPrix(supplement)}</dd>
                </div>
              )}
              <div className="mt-1 flex items-baseline justify-between gap-4 border-t border-foreground/10 pt-3 text-base font-semibold">
                <dt>Total</dt>
                <dd className="text-lg text-primary tabular-nums">
                  {formaterPrix(total)}
                </dd>
              </div>
            </dl>
          </section>

          <BoutonAjouter
            enCours={envoiEnCours}
            className="hidden md:inline-flex"
          />
        </form>
      </section>

      {/* Mobile : barre collée en bas de l'écran, qui se range en fin de
          colonne, avant le pied de page */}
      <div className="sticky bottom-0 z-40 -mx-4 flex items-center gap-4 border-t bg-card/95 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 md:hidden">
        <p className="flex flex-col">
          <span className="text-xs text-muted-foreground">Total</span>
          <span className="text-lg leading-tight font-semibold text-primary tabular-nums">
            {formaterPrix(total)}
          </span>
        </p>
        <BoutonAjouter
          enCours={envoiEnCours}
          form={ID_FORMULAIRE}
          className="flex-1"
        />
      </div>
    </>
  );
}

function Etape({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 [counter-increment:etape]">
      {children}
    </div>
  );
}

function TitreEtape({
  numeroter,
  children,
}: {
  numeroter: boolean;
  children: ReactNode;
}) {
  return (
    <h3
      className={cn(
        "flex items-center gap-2.5 font-semibold",
        numeroter && pastille,
      )}
    >
      {children}
    </h3>
  );
}

function MessageChamp({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="flex gap-1.5 text-sm text-destructive">
      <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      {message}
    </p>
  );
}

type ChoixCarteProps = {
  id: string;
  choisi: boolean;
  invalide: boolean;
  onChoisir: () => void;
  titre: string;
  description: string;
};

// Un bouton radio natif dans une grande zone cliquable : clavier (flèches),
// lecteurs d'écran et mobile fonctionnent sans code en plus.
function ChoixCarte({
  id,
  choisi,
  invalide,
  onChoisir,
  titre,
  description,
}: ChoixCarteProps) {
  return (
    <label
      htmlFor={id}
      className={cn(
        "flex cursor-pointer gap-3 rounded-xl border bg-background p-4 transition-colors hover:border-primary/50 has-checked:border-primary has-checked:bg-primary/5 has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
        invalide && "border-destructive/60",
      )}
    >
      <input
        id={id}
        type="radio"
        name="carte-propriete"
        checked={choisi}
        onChange={onChoisir}
        aria-describedby={invalide ? "carte-erreur" : undefined}
        className={cn("mt-0.5 size-4 shrink-0 accent-primary", sousEnTete)}
      />
      <span className="flex flex-col gap-0.5">
        <span className="text-sm font-medium">{titre}</span>
        <span className="text-sm text-pretty text-muted-foreground">
          {description}
        </span>
      </span>
    </label>
  );
}

function BoutonAjouter({
  enCours,
  form,
  className,
}: {
  enCours: boolean;
  form?: string;
  className?: string;
}) {
  // Désactivé seulement pendant l'envoi (fichiers en cours de transfert) :
  // avant, un clic affiche ce qui manque au lieu d'un bouton muet.
  return (
    <Button
      type="submit"
      form={form}
      size="lg"
      disabled={enCours}
      className={cn(
        "h-12 gap-2 px-6 text-base motion-safe:enabled:hover:scale-[1.02] motion-safe:enabled:active:scale-[0.98]",
        className,
      )}
    >
      {enCours && <Spinner className="size-4" />}
      {enCours ? "Ajout en cours…" : "Ajouter au panier"}
    </Button>
  );
}
