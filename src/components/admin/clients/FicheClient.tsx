"use client";

import { useRouter } from "next/navigation";
import {
  startTransition,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  useTransition,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";
import { flushSync } from "react-dom";
import {
  Ban,
  Copy,
  LoaderCircle,
  Mail,
  Pencil,
  Trash2,
  UserCheck,
  UserX,
} from "lucide-react";
import { toast } from "sonner";
import {
  Confirmation,
  EnTetePanneau,
  ErreurEnvoi,
  messageEchec,
} from "@/components/admin/clients/ElementsPanneau";
import { Button } from "@/components/ui/button";
import { SheetFooter } from "@/components/ui/sheet";
import {
  aAccesFord,
  adressePostale,
  dateComplete,
  donneesModification,
  lienTelephone,
  moisAnnee,
  nettoyer,
  nomAffiche,
  pluriel,
  saisieDepuisClient,
  telephoneLisible,
} from "@/lib/admin/fichesClients";
import {
  modifierClient,
  renvoyerInvitation,
  supprimerClient,
} from "@/lib/clients/actions";
import type { Client } from "@/lib/types/client";
import { cn } from "@/lib/utils";

// Les commandes et factures du client, lues à l'ouverture du panneau : un
// client qui en a ne peut pas être supprimé
export type Historique =
  | { etat: "lecture" }
  | { etat: "lu"; commandes: number; factures: number }
  | { etat: "erreur" };

export type PoigneeFiche = {
  // Échap : referme d'abord la question posée au pied du panneau
  demanderFermeture: () => void;
  retenir: () => boolean;
};

type Props = {
  ref: Ref<PoigneeFiche>;
  client: Client;
  historique: Historique;
  onRelireHistorique: () => void;
  refTitre: RefObject<HTMLHeadingElement | null>;
  refModifier: RefObject<HTMLButtonElement | null>;
  onModifier: () => void;
  onFermer: () => void;
};

type Etape = { nom: "repos" } | { nom: "suspension" } | { nom: "suppression" };
type Envoi = "suspension" | "reactivation" | "suppression" | "invitation";

// La fiche d'un client, en lecture : ce qu'on vient y chercher (joindre le
// client, copier son adresse) d'abord, les actions au pied du panneau
export function FicheClient({
  ref,
  client,
  historique,
  onRelireHistorique,
  refTitre,
  refModifier,
  onModifier,
  onFermer,
}: Props) {
  const router = useRouter();
  const [etape, setEtape] = useState<Etape>({ nom: "repos" });
  const [enCours, demarrer] = useTransition();
  const [envoi, setEnvoi] = useState<Envoi | null>(null);
  const [erreurEnvoi, setErreurEnvoi] = useState<string | null>(null);
  // Supprimé : plus rien à retenir
  const termine = useRef(false);
  const boutonSupprimer = useRef<HTMLButtonElement>(null);
  const boutonStatut = useRef<HTMLButtonElement>(null);
  // Après une suspension ou une réactivation, le focus va au bouton du statut
  const focusStatut = useRef(false);

  const nom = nomAffiche(client);
  const depuis = moisAnnee(client.createdAt);
  const adresse = adressePostale(client);

  // Dans la même mise à jour que la fiche : le focus ne passe jamais par le
  // panneau lui-même (Base UI y ramène un focus perdu)
  useLayoutEffect(() => {
    if (!focusStatut.current) return;
    focusStatut.current = false;
    boutonStatut.current?.focus();
  }, [client.actif]);

  // Retour à la fiche : le focus revient au bouton qui a posé la question
  function revenir() {
    const suppression = etape.nom === "suppression";
    flushSync(() => setEtape({ nom: "repos" }));
    (suppression ? boutonSupprimer : boutonStatut).current?.focus();
  }

  useImperativeHandle(ref, () => ({
    demanderFermeture() {
      if (enCours) return;
      if (etape.nom !== "repos") revenir();
      else onFermer();
    },
    retenir: () => !termine.current && enCours,
  }));

  function changerStatut(actif: boolean) {
    if (enCours) return;
    setErreurEnvoi(null);
    setEnvoi(actif ? "reactivation" : "suspension");
    demarrer(async () => {
      try {
        const resultat = await modifierClient(
          client.id,
          donneesModification(
            client,
            nettoyer(saisieDepuisClient(client)),
            actif,
          ),
        );
        if (!resultat.success) {
          setErreurEnvoi(
            messageEchec(
              resultat,
              actif
                ? "Le compte n'a pas pu être réactivé. Réessayez dans un instant."
                : "Le compte n'a pas pu être suspendu. Réessayez dans un instant.",
            ),
          );
          return;
        }
        toast.success(
          actif
            ? `Le compte de ${nom} est réactivé.`
            : `Le compte de ${nom} est suspendu.`,
        );
        focusStatut.current = true;
        // La fiche change quand la liste relue est là, pas avant
        startTransition(() => {
          router.refresh();
          setEtape({ nom: "repos" });
        });
      } catch {
        setErreurEnvoi(
          "La demande n'a pas abouti. Vérifiez votre connexion, puis réessayez.",
        );
      }
    });
  }

  function renvoyer() {
    if (enCours) return;
    setErreurEnvoi(null);
    setEnvoi("invitation");
    demarrer(async () => {
      try {
        const resultat = await renvoyerInvitation(client.id);
        if (!resultat.success) {
          setErreurEnvoi(
            messageEchec(
              resultat,
              "L'invitation n'a pas pu être renvoyée. Réessayez dans un instant.",
            ),
          );
          return;
        }
        toast.success(`Invitation renvoyée à ${client.email}.`);
        startTransition(() => router.refresh());
      } catch {
        setErreurEnvoi(
          "L'invitation n'est pas partie. Vérifiez votre connexion, puis réessayez.",
        );
      }
    });
  }

  function supprimer() {
    if (enCours) return;
    setErreurEnvoi(null);
    setEnvoi("suppression");
    demarrer(async () => {
      try {
        const resultat = await supprimerClient(client.id);
        if (!resultat.success) {
          setErreurEnvoi(
            messageEchec(
              resultat,
              "Le client n'a pas pu être supprimé. Réessayez dans un instant.",
            ),
          );
          return;
        }
        termine.current = true;
        toast.success(`Le client ${nom} est supprimé.`);
        startTransition(() => {
          router.refresh();
          onFermer();
        });
      } catch {
        setErreurEnvoi(
          "La suppression n'a pas abouti. Vérifiez votre connexion, puis réessayez.",
        );
      }
    });
  }

  function poser(suivante: Etape) {
    if (enCours) return;
    setErreurEnvoi(null);
    setEtape(suivante);
  }

  return (
    <>
      <EnTetePanneau
        titre={nom}
        description={
          <>
            N°&nbsp;
            <span className="font-medium text-foreground tabular-nums">
              {client.numeroClient}
            </span>
            {depuis ? `, client depuis ${depuis}` : null}
          </>
        }
        refTitre={refTitre}
        onFermer={() => {
          if (!enCours) onFermer();
        }}
      />

      <div className="@container/panneau min-h-0 flex-1 overflow-y-auto">
        <div className="flex flex-col gap-6 px-5 py-6 sm:px-6 [&>section+section]:border-t [&>section+section]:pt-6">
          {client.actif ? null : (
            <div className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm">
              <Ban
                className="mt-0.5 size-4 shrink-0 text-destructive"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="font-medium text-destructive">Compte suspendu</p>
                <p className="mt-0.5 text-pretty text-muted-foreground">
                  Le client n&apos;a plus accès à son espace pro tant que son
                  compte n&apos;est pas réactivé.
                </p>
              </div>
            </div>
          )}

          {client.actif && client.invitationEnvoyeeLe ? (
            <div className="flex items-start gap-3 rounded-lg border bg-muted/40 p-3 text-sm">
              <Mail
                className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="font-medium">Invitation en attente</p>
                <p className="mt-0.5 text-pretty text-muted-foreground">
                  Le client n&apos;a pas encore créé son mot de passe. Dernier
                  envoi le {dateComplete(client.invitationEnvoyeeLe)}, lien
                  valable 24&nbsp;heures.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={renvoyer}
                  aria-disabled={enCours || undefined}
                  className="mt-3"
                >
                  {enCours && envoi === "invitation" ? (
                    <LoaderCircle
                      className="motion-safe:animate-spin"
                      aria-hidden="true"
                    />
                  ) : null}
                  {enCours && envoi === "invitation"
                    ? "Envoi…"
                    : "Renvoyer l'invitation"}
                </Button>
              </div>
            </div>
          ) : null}

          <Section titre="Coordonnées">
            <dl className="flex flex-col gap-3 text-sm">
              <Ligne terme="E-mail">
                <span className="flex min-w-0 items-center gap-1">
                  <a
                    href={`mailto:${client.email}`}
                    className={classeLien("truncate")}
                  >
                    {client.email}
                  </a>
                  <BoutonCopier
                    texte={client.email}
                    libelle="Copier l'adresse e-mail"
                    message="Adresse e-mail copiée."
                  />
                </span>
              </Ligne>
              <Ligne terme="Téléphone">
                <Telephone numero={client.telephone} />
              </Ligne>
              <Ligne terme="Portable">
                <Telephone numero={client.portable} />
              </Ligne>
            </dl>
          </Section>

          <Section
            titre="Adresse"
            action={
              adresse.length > 0 ? (
                <BoutonCopier
                  texte={adresse.join("\n")}
                  libelle="Copier l'adresse"
                  message="Adresse copiée."
                  visible
                />
              ) : null
            }
          >
            {adresse.length > 0 ? (
              <address className="text-sm leading-relaxed not-italic">
                {adresse.map((ligne, index) => (
                  <span key={index} className="block">
                    {ligne}
                  </span>
                ))}
              </address>
            ) : (
              <p className="text-sm text-muted-foreground">
                Aucune adresse enregistrée.
              </p>
            )}
          </Section>

          <Section titre="Compte">
            <dl className="flex flex-col gap-3 text-sm">
              <Ligne terme="Statut">
                {!client.actif
                  ? "Suspendu"
                  : client.invitationEnvoyeeLe
                    ? "Invitation en attente"
                    : "Actif"}
              </Ligne>
              <Ligne terme="Catalogue FORD">
                {aAccesFord(client) ? "Accessible" : "Non accessible"}
              </Ligne>
              <Ligne terme="Historique">
                <TexteHistorique historique={historique} />
              </Ligne>
            </dl>
          </Section>

          <Section titre="Note">
            {client.note?.trim() ? (
              <p className="text-sm text-pretty whitespace-pre-line">
                {client.note.trim()}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">Aucune note.</p>
            )}
          </Section>
        </div>
      </div>

      <SheetFooter className="@container/pied gap-3 border-t bg-card px-5 py-4 sm:px-6">
        <ErreurEnvoi message={erreurEnvoi} />
        {etape.nom === "suspension" ? (
          <Confirmation
            question={`Suspendre le compte de ${nom}\u00a0?`}
            detail="Il n'aura plus accès à son espace pro. Ses commandes et ses factures sont conservées, et vous pourrez réactiver son compte à tout moment."
            garder="Garder le compte actif"
            onGarder={revenir}
            action={{
              libelle: "Suspendre le compte",
              libelleEnCours: "Suspension…",
              onClick: () => changerStatut(false),
              destructive: true,
            }}
            enCours={enCours && envoi === "suspension"}
          />
        ) : etape.nom === "suppression" ? (
          <QuestionSuppression
            client={client}
            nom={nom}
            historique={historique}
            onGarder={revenir}
            onSupprimer={supprimer}
            onSuspendre={() => changerStatut(false)}
            onRelire={onRelireHistorique}
            envoi={enCours ? envoi : null}
          />
        ) : (
          <div className="flex flex-col-reverse gap-2 @sm/pied:flex-row @sm/pied:flex-wrap @sm/pied:items-center">
            <Button
              ref={boutonSupprimer}
              type="button"
              variant="ghost"
              onClick={() => poser({ nom: "suppression" })}
              aria-disabled={enCours || undefined}
              className="text-destructive hover:bg-destructive/10 hover:text-destructive @sm/pied:mr-auto @sm/pied:-ml-2.5"
            >
              <Trash2 aria-hidden="true" />
              Supprimer
            </Button>
            <Button
              ref={boutonStatut}
              type="button"
              variant="outline"
              onClick={() =>
                client.actif
                  ? poser({ nom: "suspension" })
                  : changerStatut(true)
              }
              aria-disabled={enCours || undefined}
            >
              {enCours && envoi === "reactivation" ? (
                <LoaderCircle
                  className="motion-safe:animate-spin"
                  aria-hidden="true"
                />
              ) : client.actif ? (
                <UserX aria-hidden="true" />
              ) : (
                <UserCheck aria-hidden="true" />
              )}
              {client.actif
                ? "Suspendre le compte"
                : enCours && envoi === "reactivation"
                  ? "Réactivation…"
                  : "Réactiver le compte"}
            </Button>
            <Button
              ref={refModifier}
              type="button"
              onClick={onModifier}
              aria-disabled={enCours || undefined}
            >
              <Pencil aria-hidden="true" />
              Modifier
            </Button>
          </div>
        )}
      </SheetFooter>
    </>
  );
}

type PropsSuppression = {
  client: Client;
  nom: string;
  historique: Historique;
  onGarder: () => void;
  onSupprimer: () => void;
  onSuspendre: () => void;
  onRelire: () => void;
  envoi: Envoi | null;
};

// Un client qui a des commandes ou des factures ne peut pas être supprimé :
// la question l'explique, et propose de suspendre son compte à la place
function QuestionSuppression({
  client,
  nom,
  historique,
  onGarder,
  onSupprimer,
  onSuspendre,
  onRelire,
  envoi,
}: PropsSuppression) {
  if (
    historique.etat === "lu" &&
    (historique.commandes > 0 || historique.factures > 0)
  ) {
    const rattache = [
      historique.commandes > 0
        ? pluriel(historique.commandes, "commande")
        : null,
      historique.factures > 0 ? pluriel(historique.factures, "facture") : null,
    ]
      .filter(Boolean)
      .join(" et ");
    return (
      <Confirmation
        question="Ce client ne peut pas être supprimé"
        detail={
          client.actif
            ? `Il a ${rattache}, qui doivent rester rattachées à sa fiche. Pour lui retirer l'accès à l'espace pro, suspendez plutôt son compte.`
            : `Il a ${rattache}, qui doivent rester rattachées à sa fiche. Son compte est déjà suspendu\u00a0: il n'a plus accès à l'espace pro.`
        }
        garder="Retour à la fiche"
        onGarder={onGarder}
        action={
          client.actif
            ? {
                libelle: "Suspendre le compte",
                libelleEnCours: "Suspension…",
                onClick: onSuspendre,
                destructive: true,
              }
            : null
        }
        enCours={envoi === "suspension"}
      />
    );
  }

  if (historique.etat === "erreur") {
    return (
      <Confirmation
        question={`Supprimer ${nom}\u00a0?`}
        detail={
          "Ses commandes et ses factures n'ont pas pu être vérifiées\u00a0: sans cette vérification, il ne peut pas être supprimé."
        }
        garder="Garder le client"
        onGarder={onGarder}
        action={{
          libelle: "Vérifier à nouveau",
          libelleEnCours: "Vérification…",
          onClick: onRelire,
        }}
      />
    );
  }

  const lecture = historique.etat === "lecture";
  return (
    <Confirmation
      question={`Supprimer ${nom}\u00a0?`}
      detail={
        lecture
          ? "Vérification de ses commandes et de ses factures…"
          : "Aucune commande ni facture ne lui est rattachée. Sa fiche et son compte de connexion seront supprimés définitivement."
      }
      garder="Garder le client"
      onGarder={onGarder}
      action={{
        libelle: "Supprimer le client",
        libelleEnCours: "Suppression…",
        onClick: onSupprimer,
        destructive: true,
        indisponible: lecture,
      }}
      enCours={envoi === "suppression"}
    />
  );
}

function TexteHistorique({ historique }: { historique: Historique }) {
  if (historique.etat === "lecture")
    return <span className="text-muted-foreground">Lecture…</span>;
  if (historique.etat === "erreur")
    return (
      <span className="text-muted-foreground">Indisponible pour le moment</span>
    );
  const { commandes, factures } = historique;
  if (commandes === 0 && factures === 0) return <>Aucune commande ni facture</>;
  return (
    <span className="tabular-nums">
      {pluriel(commandes, "commande")}, {pluriel(factures, "facture")}
    </span>
  );
}

function Section({
  titre,
  action,
  children,
}: {
  titre: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex min-h-8 items-center justify-between gap-3">
        <h3 className="font-semibold">{titre}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

function Ligne({ terme, children }: { terme: string; children: ReactNode }) {
  return (
    <div className="grid gap-0.5 @md/panneau:grid-cols-[9rem_minmax(0,1fr)] @md/panneau:gap-4">
      <dt className="text-muted-foreground">{terme}</dt>
      <dd className="min-w-0">{children}</dd>
    </div>
  );
}

function classeLien(supplement?: string) {
  return cn(
    "underline decoration-foreground/25 underline-offset-4 transition-colors hover:decoration-foreground",
    supplement,
  );
}

function Telephone({ numero }: { numero: string | undefined }) {
  const valeur = numero?.trim();
  if (!valeur)
    return <span className="text-muted-foreground">Non renseigné</span>;
  return (
    <a
      href={lienTelephone(valeur)}
      className={classeLien("whitespace-nowrap tabular-nums")}
    >
      {telephoneLisible(valeur)}
    </a>
  );
}

type PropsCopier = {
  texte: string;
  libelle: string;
  message: string;
  visible?: boolean;
};

function BoutonCopier({
  texte,
  libelle,
  message,
  visible = false,
}: PropsCopier) {
  async function copier() {
    try {
      await navigator.clipboard.writeText(texte);
      toast.success(message);
    } catch {
      toast.error(
        "La copie n'a pas abouti. Sélectionnez le texte pour le copier.",
      );
    }
  }
  return visible ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={copier}
      className="-mr-2"
    >
      <Copy aria-hidden="true" />
      {libelle}
    </Button>
  ) : (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      onClick={copier}
      className="-my-1 shrink-0 text-muted-foreground"
    >
      <Copy aria-hidden="true" />
      <span className="sr-only">{libelle}</span>
    </Button>
  );
}
