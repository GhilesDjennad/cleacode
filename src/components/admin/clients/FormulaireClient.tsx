"use client";

import { useRouter } from "next/navigation";
import {
  startTransition,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  useTransition,
  type FormEvent,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";
import { flushSync } from "react-dom";
import { LoaderCircle, Lock, Plus, X } from "lucide-react";
import { toast } from "sonner";
import {
  ChampAdresse,
  type SuggestionAdresse,
} from "@/components/admin/clients/ChampAdresse";
import {
  Confirmation,
  EnTetePanneau,
  ErreurEnvoi,
  messageEchec,
} from "@/components/admin/clients/ElementsPanneau";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SheetFooter } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import {
  LIGNES_ADRESSE_MAX,
  ORDRE_CHAMPS,
  analyserSaisie,
  donneesInvitation,
  donneesModification,
  empreinte,
  erreurDoublon,
  estFrance,
  nomAffiche,
  saisieDepuisClient,
  saisieVierge,
  type ChampVerifie,
  type ErreursSaisie,
  type SaisieClient,
} from "@/lib/admin/fichesClients";
import { inviterClient, modifierClient } from "@/lib/clients/actions";
import type { Client } from "@/lib/types/client";
import { cn } from "@/lib/utils";

export type PoigneeFormulaire = {
  // Échap, clic à côté ou croix : ferme, ou demande d'abord
  demanderFermeture: () => void;
  // Le bouton Retour du navigateur veut fermer le panneau : true s'il reste
  // ouvert (saisie non enregistrée, envoi en cours)
  retenir: () => boolean;
};

type Props = {
  ref: Ref<PoigneeFormulaire>;
  // null : invitation d'un nouveau client
  client: Client | null;
  clients: readonly Client[];
  refTitre: RefObject<HTMLHeadingElement | null>;
  refPremierChamp: RefObject<HTMLInputElement | null>;
  onFermer: () => void;
  // Annuler sans rien enregistrer (une modification revient à la fiche)
  onAnnuler: () => void;
  // Enregistré ou invité : appelé dans la transition qui relit la liste
  onTermine: (email: string) => void;
};

type Etape = { nom: "saisie" } | { nom: "abandon"; puis: "fermer" | "annuler" };

// Le formulaire d'un client : modification de sa fiche, ou invitation d'un
// nouveau client (avec son adresse e-mail, qui ne change plus ensuite)
export function FormulaireClient({
  ref,
  client,
  clients,
  refTitre,
  refPremierChamp,
  onFermer,
  onAnnuler,
  onTermine,
}: Props) {
  const router = useRouter();
  const invitation = client === null;
  const [initiale] = useState(() =>
    client ? saisieDepuisClient(client) : saisieVierge(),
  );
  const [saisie, setSaisie] = useState(initiale);
  const [erreurs, setErreurs] = useState<ErreursSaisie>({});
  // Après un premier essai, les erreurs se mettent à jour à chaque frappe
  const [essaye, setEssaye] = useState(false);
  const [etape, setEtape] = useState<Etape>({ nom: "saisie" });
  const [enCours, demarrer] = useTransition();
  const [erreurEnvoi, setErreurEnvoi] = useState<string | null>(null);

  // Enregistré : plus rien à retenir
  const termine = useRef(false);
  const retourFocus = useRef<HTMLElement | null>(null);
  const boutonEnregistrer = useRef<HTMLButtonElement>(null);
  const prefixe = useId();
  const idDe = (
    champ: ChampVerifie | "nomSociete" | "ville" | "pays" | "note",
  ) => `${prefixe}-${champ}`;
  const idLigne = (index: number) => `${prefixe}-adresse-${index}`;

  const modifiee = empreinte(saisie) !== empreinte(initiale);
  const france = estFrance(saisie.pays);

  // Fermer l'onglet ou recharger la page avec une saisie en cours : le
  // navigateur demande confirmation
  useEffect(() => {
    if (!modifiee) return;
    const prevenir = (evenement: BeforeUnloadEvent) =>
      evenement.preventDefault();
    window.addEventListener("beforeunload", prevenir);
    return () => window.removeEventListener("beforeunload", prevenir);
  }, [modifiee]);

  function demander(puis: "fermer" | "annuler") {
    if (enCours) return;
    if (termine.current || !modifiee) {
      if (puis === "fermer") onFermer();
      else onAnnuler();
      return;
    }
    if (etape.nom !== "abandon") {
      const actif = document.activeElement;
      retourFocus.current = actif instanceof HTMLElement ? actif : null;
    }
    setEtape({ nom: "abandon", puis });
  }

  useImperativeHandle(ref, () => ({
    demanderFermeture: () => demander("fermer"),
    retenir() {
      if (termine.current) return false;
      if (enCours) return true;
      if (!modifiee) return false;
      demander("fermer");
      return true;
    },
  }));

  // Retour au formulaire : le focus revient là où il était avant la question
  function reprendre() {
    flushSync(() => setEtape({ nom: "saisie" }));
    const cibleFocus = retourFocus.current?.isConnected
      ? retourFocus.current
      : boutonEnregistrer.current;
    cibleFocus?.focus();
  }

  function modifier(changement: Partial<SaisieClient>) {
    const suivante = { ...saisie, ...changement };
    setSaisie(suivante);
    if (essaye) {
      const analyse = analyserSaisie(suivante, { clients, client, initiale });
      setErreurs(analyse.ok ? {} : analyse.erreurs);
    } else if (Object.keys(changement).some((champ) => champ in erreurs)) {
      // Avant tout essai, seule l'erreur du champ corrigé disparaît
      setErreurs((precedentes) =>
        Object.fromEntries(
          Object.entries(precedentes).filter(
            ([champ]) => !(champ in changement),
          ),
        ),
      );
    }
    if (etape.nom === "abandon") setEtape({ nom: "saisie" });
  }

  // Un numéro ou une adresse e-mail déjà pris est signalé dès que l'on quitte le champ
  function verifierDoublon(champ: "numeroClient" | "email") {
    const message = erreurDoublon(champ, saisie, { clients, client, initiale });
    if (message)
      setErreurs((precedentes) => ({ ...precedentes, [champ]: message }));
  }

  function focaliserErreur(liste: ErreursSaisie) {
    const champ = ORDRE_CHAMPS.find((nom) => liste[nom]);
    if (champ)
      requestAnimationFrame(() =>
        document.getElementById(idDe(champ))?.focus(),
      );
  }

  // --- Adresse ---

  function changerLigne(index: number, valeur: string) {
    modifier({
      adresses: saisie.adresses.map((ligne, rang) =>
        rang === index ? valeur : ligne,
      ),
    });
  }

  function ajouterLigne() {
    flushSync(() => modifier({ adresses: [...saisie.adresses, ""] }));
    document.getElementById(idLigne(saisie.adresses.length))?.focus();
  }

  function retirerLigne(index: number) {
    flushSync(() =>
      modifier({
        adresses: saisie.adresses.filter((_, rang) => rang !== index),
      }),
    );
    document.getElementById(idLigne(index - 1))?.focus();
  }

  function choisirAdresse(suggestion: SuggestionAdresse) {
    modifier({
      adresses: [suggestion.voie, ...saisie.adresses.slice(1)],
      codePostal: suggestion.codePostal,
      ville: suggestion.ville,
    });
  }

  // --- Envoi ---

  function enregistrer(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    if (enCours) return;
    // Rien n'a changé : il n'y a rien à vérifier ni à enregistrer
    if (!invitation && !modifiee) {
      onAnnuler();
      return;
    }
    setEssaye(true);
    setErreurEnvoi(null);
    const analyse = analyserSaisie(saisie, { clients, client, initiale });
    if (!analyse.ok) {
      setErreurs(analyse.erreurs);
      focaliserErreur(analyse.erreurs);
      return;
    }
    setErreurs({});
    const { donnees } = analyse;

    demarrer(async () => {
      try {
        const resultat = client
          ? await modifierClient(
              client.id,
              donneesModification(client, donnees),
            )
          : await inviterClient(donneesInvitation(donnees));
        if (!resultat.success) {
          setErreurEnvoi(
            messageEchec(
              resultat,
              client
                ? "La fiche n'a pas pu être enregistrée. Réessayez dans un instant."
                : "L'invitation n'a pas pu être envoyée. Réessayez dans un instant.",
            ),
          );
          return;
        }
        termine.current = true;
        toast.success(
          client
            ? `La fiche de ${nomAffiche(donnees)} est enregistrée.`
            : `Invitation envoyée à ${donnees.email}.`,
        );
        // La vue change quand la liste relue est là, pas avant
        startTransition(() => {
          router.refresh();
          onTermine(donnees.email);
        });
      } catch {
        setErreurEnvoi(
          client
            ? "L'enregistrement n'a pas abouti. Vérifiez votre connexion, puis réessayez."
            : "L'invitation n'est pas partie. Vérifiez votre connexion, puis réessayez.",
        );
      }
    });
  }

  const nombreErreurs = Object.keys(erreurs).length;

  return (
    <form
      noValidate
      onSubmit={enregistrer}
      className="flex min-h-0 flex-1 flex-col"
    >
      <EnTetePanneau
        titre={client ? nomAffiche(client) : "Inviter un client"}
        description={
          client
            ? "Modification de la fiche"
            : "Il recevra un e-mail pour activer son accès à l'espace pro."
        }
        refTitre={refTitre}
        onFermer={() => demander("fermer")}
      />

      <div className="@container/panneau min-h-0 flex-1 overflow-y-auto">
        <div className="flex flex-col gap-8 px-5 py-6 sm:px-6 [&>section+section]:border-t [&>section+section]:pt-8">
          <Section titre="Client">
            <div className="grid gap-4 @md/panneau:grid-cols-[minmax(0,11rem)_minmax(0,1fr)]">
              <Champ
                id={idDe("numeroClient")}
                libelle="N° client"
                erreur={erreurs.numeroClient}
              >
                <Input
                  ref={refPremierChamp}
                  {...decrit(idDe("numeroClient"), {
                    erreur: erreurs.numeroClient,
                  })}
                  // En modification, le panneau passe de la fiche au formulaire : le focus suit
                  autoFocus={!invitation}
                  value={saisie.numeroClient}
                  onChange={(evenement) =>
                    modifier({ numeroClient: evenement.target.value })
                  }
                  onBlur={() => verifierDoublon("numeroClient")}
                  autoComplete="off"
                  spellCheck={false}
                  className="h-9"
                />
              </Champ>
              <Champ
                id={idDe("nomSociete")}
                libelle="Raison sociale"
                facultatif
              >
                <Input
                  id={idDe("nomSociete")}
                  value={saisie.nomSociete}
                  onChange={(evenement) =>
                    modifier({ nomSociete: evenement.target.value })
                  }
                  autoComplete="off"
                  className="h-9"
                />
              </Champ>
            </div>
          </Section>

          <Section titre="Coordonnées">
            {client ? (
              <EmailVerrouille email={client.email} />
            ) : (
              <Champ
                id={idDe("email")}
                libelle="E-mail"
                erreur={erreurs.email}
                aide="L'invitation part à cette adresse, qui sert ensuite d'identifiant de connexion."
              >
                <Input
                  {...decrit(idDe("email"), {
                    aide: true,
                    erreur: erreurs.email,
                  })}
                  type="email"
                  inputMode="email"
                  value={saisie.email}
                  onChange={(evenement) =>
                    modifier({ email: evenement.target.value })
                  }
                  onBlur={() => verifierDoublon("email")}
                  autoComplete="off"
                  spellCheck={false}
                  className="h-9"
                />
              </Champ>
            )}
            <div className="grid gap-4 @md/panneau:grid-cols-2">
              {(["telephone", "portable"] as const).map((champ) => (
                <Champ
                  key={champ}
                  id={idDe(champ)}
                  libelle={champ === "telephone" ? "Téléphone" : "Portable"}
                  facultatif
                  erreur={erreurs[champ]}
                >
                  <Input
                    {...decrit(idDe(champ), { erreur: erreurs[champ] })}
                    type="tel"
                    value={saisie[champ]}
                    onChange={(evenement) =>
                      modifier(
                        champ === "telephone"
                          ? { telephone: evenement.target.value }
                          : { portable: evenement.target.value },
                      )
                    }
                    autoComplete="off"
                    className="h-9 tabular-nums"
                  />
                </Champ>
              ))}
            </div>
          </Section>

          <Section
            titre="Adresse"
            description={
              france
                ? "Des adresses sont proposées dès les premiers caractères."
                : "Les adresses ne sont proposées que pour la France."
            }
          >
            <Champ id={idLigne(0)} libelle="Numéro et voie" facultatif>
              <ChampAdresse
                id={idLigne(0)}
                valeur={saisie.adresses[0] ?? ""}
                onChange={(valeur) => changerLigne(0, valeur)}
                onChoisir={choisirAdresse}
                suggestions={france}
              />
            </Champ>
            {saisie.adresses.slice(1).map((ligne, rang) => {
              const index = rang + 1;
              return (
                <Champ
                  key={index}
                  id={idLigne(index)}
                  libelle={
                    <>
                      Complément d&apos;adresse
                      <span className="sr-only"> {index}</span>
                    </>
                  }
                  facultatif
                >
                  <div className="flex gap-2">
                    <Input
                      id={idLigne(index)}
                      value={ligne}
                      onChange={(evenement) =>
                        changerLigne(index, evenement.target.value)
                      }
                      placeholder="Bâtiment, zone d'activité, boîte postale…"
                      autoComplete="off"
                      className="h-9"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => retirerLigne(index)}
                      className="size-9 shrink-0 text-muted-foreground"
                    >
                      <X aria-hidden="true" />
                      <span className="sr-only">
                        Retirer le complément d&apos;adresse {index}
                      </span>
                    </Button>
                  </div>
                </Champ>
              );
            })}
            {saisie.adresses.length < LIGNES_ADRESSE_MAX ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={ajouterLigne}
                className="-ml-2 self-start"
              >
                <Plus aria-hidden="true" />
                Ajouter un complément d&apos;adresse
              </Button>
            ) : null}
            <div className="grid gap-4 @md/panneau:grid-cols-[minmax(0,11rem)_minmax(0,1fr)]">
              <Champ
                id={idDe("codePostal")}
                libelle="Code postal"
                facultatif
                erreur={erreurs.codePostal}
              >
                <Input
                  {...decrit(idDe("codePostal"), {
                    erreur: erreurs.codePostal,
                  })}
                  value={saisie.codePostal}
                  onChange={(evenement) =>
                    modifier({ codePostal: evenement.target.value })
                  }
                  inputMode={france ? "numeric" : "text"}
                  autoComplete="off"
                  className="h-9 tabular-nums"
                />
              </Champ>
              <Champ id={idDe("ville")} libelle="Ville" facultatif>
                <Input
                  id={idDe("ville")}
                  value={saisie.ville}
                  onChange={(evenement) =>
                    modifier({ ville: evenement.target.value })
                  }
                  autoComplete="off"
                  className="h-9"
                />
              </Champ>
            </div>
            <Champ
              id={idDe("pays")}
              libelle="Pays"
              facultatif
              className="@md/panneau:max-w-60"
            >
              <Input
                id={idDe("pays")}
                value={saisie.pays}
                onChange={(evenement) =>
                  modifier({ pays: evenement.target.value })
                }
                autoComplete="off"
                className="h-9"
              />
            </Champ>
          </Section>

          <Section titre="Accès">
            <CaseOption
              coche={saisie.ford}
              onChange={(ford) => modifier({ ford })}
              titre="Catalogue FORD"
              effet="Ouvre l'accès au catalogue FORD depuis son espace pro."
            />
          </Section>

          <Section>
            <Champ
              id={idDe("note")}
              libelle="Note"
              facultatif
              aide="Interlocuteur, horaires de livraison, conditions particulières…"
            >
              <Textarea
                {...decrit(idDe("note"), { aide: true })}
                value={saisie.note}
                onChange={(evenement) =>
                  modifier({ note: evenement.target.value })
                }
                rows={3}
              />
            </Champ>
          </Section>
        </div>
      </div>

      <SheetFooter className="@container/pied gap-3 border-t bg-card px-5 py-4 sm:px-6">
        <ErreurEnvoi message={erreurEnvoi} />
        {etape.nom === "abandon" ? (
          <Confirmation
            question={
              invitation
                ? "Abandonner cette invitation\u00a0?"
                : "Abandonner vos modifications\u00a0?"
            }
            detail={
              invitation
                ? "Aucune invitation ne sera envoyée\u00a0; ce que vous avez saisi sera perdu."
                : "La fiche restera telle qu'elle était avant vos modifications."
            }
            garder="Continuer la saisie"
            onGarder={reprendre}
            action={{
              libelle: "Abandonner",
              libelleEnCours: "Abandonner",
              onClick: () => {
                termine.current = true;
                if (etape.puis === "fermer") onFermer();
                else onAnnuler();
              },
            }}
          />
        ) : (
          <div className="flex flex-col-reverse gap-2 @sm/pied:flex-row @sm/pied:flex-wrap @sm/pied:items-center @sm/pied:justify-end">
            {essaye && nombreErreurs > 0 ? (
              <p className="text-center text-sm text-destructive @sm/pied:mr-auto @sm/pied:text-left">
                {nombreErreurs === 1
                  ? "Un champ à corriger"
                  : `${nombreErreurs} champs à corriger`}
              </p>
            ) : null}
            <Button
              type="button"
              variant="outline"
              onClick={() => demander("annuler")}
              aria-disabled={enCours || undefined}
            >
              Annuler
            </Button>
            <Button
              ref={boutonEnregistrer}
              type="submit"
              aria-disabled={enCours || undefined}
            >
              {enCours ? (
                <LoaderCircle
                  className="motion-safe:animate-spin"
                  aria-hidden="true"
                />
              ) : null}
              {invitation
                ? enCours
                  ? "Envoi de l'invitation…"
                  : "Envoyer l'invitation"
                : enCours
                  ? "Enregistrement…"
                  : "Enregistrer"}
            </Button>
          </div>
        )}
      </SheetFooter>
    </form>
  );
}

function EmailVerrouille({ email }: { email: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <p className="text-sm leading-snug font-medium">E-mail</p>
      <p className="flex min-w-0 items-center gap-2 rounded-lg border border-dashed px-2.5 py-2 text-sm">
        <Lock
          className="size-3.5 shrink-0 text-muted-foreground"
          aria-hidden="true"
        />
        <span className="truncate">{email}</span>
      </p>
      <p className="text-xs text-pretty text-muted-foreground">
        C&apos;est l&apos;identifiant de connexion du client&nbsp;: il ne se
        modifie pas ici.
      </p>
    </div>
  );
}

function Section({
  titre,
  description,
  children,
}: {
  titre?: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4">
      {titre ? (
        <div>
          <h3 className="font-semibold">{titre}</h3>
          {description ? (
            <p className="mt-0.5 text-sm text-pretty text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}

type PropsChamp = {
  id: string;
  libelle: ReactNode;
  facultatif?: boolean;
  aide?: ReactNode;
  erreur?: string;
  className?: string;
  children: ReactNode;
};

function Champ({
  id,
  libelle,
  facultatif,
  aide,
  erreur,
  className,
  children,
}: PropsChamp) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <Label htmlFor={id} className="block leading-snug">
        {libelle}
        {facultatif ? (
          <span className="font-normal text-muted-foreground">
            {" "}
            (facultatif)
          </span>
        ) : null}
      </Label>
      {children}
      {erreur ? (
        <p
          id={`${id}-erreur`}
          className="text-xs font-medium text-pretty text-destructive"
        >
          {erreur}
        </p>
      ) : null}
      {aide ? (
        <p
          id={`${id}-aide`}
          className="text-xs text-pretty text-muted-foreground"
        >
          {aide}
        </p>
      ) : null}
    </div>
  );
}

// Les attributs qui relient un champ à son aide et à son erreur
function decrit(
  id: string,
  { aide = false, erreur }: { aide?: boolean; erreur?: string },
) {
  const decrivent = [erreur ? `${id}-erreur` : null, aide ? `${id}-aide` : null]
    .filter(Boolean)
    .join(" ");
  return {
    id,
    "aria-invalid": erreur ? true : undefined,
    "aria-describedby": decrivent || undefined,
  };
}

// Le nom de la case est son titre ; ce qu'elle change pour le client la décrit
function CaseOption({
  coche,
  onChange,
  titre,
  effet,
}: {
  coche: boolean;
  onChange: (coche: boolean) => void;
  titre: string;
  effet: string;
}) {
  const id = useId();
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input
        type="checkbox"
        checked={coche}
        onChange={(evenement) => onChange(evenement.target.checked)}
        aria-labelledby={`${id}-titre`}
        aria-describedby={`${id}-effet`}
        className="mt-0.5 size-4 shrink-0 accent-primary"
      />
      <span className="text-sm">
        <span id={`${id}-titre`} className="block font-medium">
          {titre}
        </span>
        <span
          id={`${id}-effet`}
          className="mt-0.5 block text-pretty text-muted-foreground"
        >
          {effet}
        </span>
      </span>
    </label>
  );
}
