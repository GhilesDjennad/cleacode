"use client";

import { usePathname, useSearchParams } from "next/navigation";
import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { SearchX, UserPlus, Users, type LucideIcon } from "lucide-react";
import { BoutonActualiser } from "@/components/admin/accueil/BoutonActualiser";
import { EnTeteClients } from "@/components/admin/clients/EnTeteClients";
import { FiltresClients } from "@/components/admin/clients/FiltresClients";
import { ListeClients } from "@/components/admin/clients/ListeClients";
import {
  PanneauClient,
  type PoigneePanneau,
} from "@/components/admin/clients/PanneauClient";
import { Button } from "@/components/ui/button";
import { pluriel } from "@/lib/admin/fichesClients";
import {
  FILTRES_PAR_DEFAUT,
  adresseClients,
  filtrer,
  filtresActifs,
  indexer,
  lireCible,
  lireDepart,
  memeCible,
  trier,
  type Cible,
  type Filtres,
} from "@/lib/admin/filtresClients";
import type { Client } from "@/lib/types/client";

type Props = {
  clients: Client[];
};

// La liste des clients et le panneau d'un client. Les filtres et le panneau
// ouvert sont dans l'adresse, écrite directement dans l'historique : rien
// n'est redemandé au serveur, un rechargement retrouve la même vue, et le
// bouton Retour ferme le panneau.
export function AnnuaireClients({ clients }: Props) {
  const parametres = useSearchParams();
  const chemin = usePathname();
  const [depart] = useState(() => lireDepart(parametres, clients));
  const [filtres, setFiltres] = useState<Filtres>(depart.filtres);
  const [cible, setCible] = useState<Cible>(depart.cible);
  // Le client qui vient d'être enregistré ou invité (id ou e-mail), mis en
  // évidence un instant
  const [recent, setRecent] = useState<string | null>(null);

  const panneau = useRef<PoigneePanneau>(null);
  // Le panneau a sa propre entrée d'historique, ajoutée par la page : le
  // fermer, c'est revenir en arrière. Ouvert par l'adresse, il la remplace.
  const entreeAjoutee = useRef(false);
  const retourAttendu = useRef(false);
  // Ce qui avait le focus à l'ouverture, pour l'y ramener à la fermeture
  const declencheur = useRef<HTMLElement | null>(null);
  const dernierOuvert = useRef<string | null>(null);

  // La frappe reste fluide : la liste suit les filtres avec un temps de retard
  const filtresAppliques = useDeferredValue(filtres);
  const index = useMemo(() => indexer(clients), [clients]);
  const resultat = useMemo(
    () => filtrer(index, filtresAppliques),
    [index, filtresAppliques],
  );
  const liste = useMemo(
    () => trier(resultat.clients, filtresAppliques.tri),
    [resultat, filtresAppliques.tri],
  );

  // --- L'adresse ---

  // L'ancien lien ?recherche=… est réécrit une fois, sans entrée d'historique
  useEffect(() => {
    if (depart.ancienLien)
      remplacerAdresse(adresseClients(chemin, depart.filtres, depart.cible));
  }, [chemin, depart]);

  // Les filtres passent dans l'adresse à la pause de la frappe, sans créer
  // d'entrée d'historique
  useEffect(() => {
    const minuteur = setTimeout(() => {
      // Le panneau a sa propre entrée ; la page a peut-être déjà été quittée
      if (window.location.pathname !== chemin) return;
      if (lireCible(new URLSearchParams(window.location.search)) !== null)
        return;
      remplacerAdresse(adresseClients(chemin, filtres, null));
    }, 300);
    return () => clearTimeout(minuteur);
  }, [chemin, filtres]);

  function changerFiltres(changement: Partial<Filtres>) {
    setFiltres((precedents) => ({ ...precedents, ...changement }));
  }

  function effacerFiltres() {
    // Le tri n'est pas un filtre : il reste
    setFiltres((precedents) => ({
      ...FILTRES_PAR_DEFAUT,
      tri: precedents.tri,
    }));
  }

  function ouvrir(suivante: Exclude<Cible, null>) {
    declencheur.current = elementActif();
    // L'entrée de la liste garde les filtres en cours, même tapés à l'instant
    remplacerAdresse(adresseClients(chemin, filtres, null));
    window.history.pushState(
      null,
      "",
      adresseClients(chemin, filtres, suivante),
    );
    entreeAjoutee.current = true;
    setCible(suivante);
  }

  function fermer() {
    setCible(null);
    if (entreeAjoutee.current) {
      entreeAjoutee.current = false;
      retourAttendu.current = true;
      window.history.back();
    } else {
      window.history.replaceState(
        null,
        "",
        adresseClients(chemin, filtres, null),
      );
    }
  }

  // Retour et Suivant du navigateur ouvrent et ferment le panneau
  const retour = useRef(() => {});
  useEffect(() => {
    function auRetour() {
      if (retourAttendu.current) {
        retourAttendu.current = false;
        return;
      }
      // La page est quittée : le routeur de Next.js s'en charge
      if (window.location.pathname !== chemin) return;
      const demandee = lireCible(new URLSearchParams(window.location.search));
      if (memeCible(demandee, cible)) return;
      if (cible !== null && panneau.current?.retenir()) {
        // Une saisie n'est pas enregistrée : le panneau reste, et demande quoi en faire
        window.history.pushState(
          null,
          "",
          adresseClients(chemin, filtres, cible),
        );
        entreeAjoutee.current = true;
        return;
      }
      // Suivant, depuis la liste : l'entrée de la liste est juste derrière
      entreeAjoutee.current = cible === null && demandee !== null;
      if (cible === null) declencheur.current = elementActif();
      setCible(demandee);
    }
    retour.current = auRetour;
  });

  // L'écouteur est branché une seule fois et appelle le dernier auRetour :
  // rebranché à chaque changement d'état, il pouvait manquer un Retour
  // survenu pendant un rendu
  useEffect(() => {
    const ecouter = () => retour.current();
    window.addEventListener("popstate", ecouter);
    return () => window.removeEventListener("popstate", ecouter);
  }, []);

  useEffect(() => {
    if (cible?.mode === "client") dernierOuvert.current = cible.id;
  }, [cible]);

  // Le panneau a quitté la page : si le focus s'est perdu en route (client
  // supprimé, liste relue pendant la fermeture), il revient sur la liste
  function apresFermeture() {
    const actif = document.activeElement;
    if (actif && actif !== document.body && actif.isConnected) return;
    const repli = declencheur.current?.isConnected
      ? declencheur.current
      : lienVisible(dernierOuvert.current);
    (
      repli ?? document.querySelector<HTMLElement>('main input[type="search"]')
    )?.focus();
  }

  useEffect(() => {
    if (!recent) return;
    const minuteur = setTimeout(() => setRecent(null), 2500);
    return () => clearTimeout(minuteur);
  }, [recent]);

  function apresInvitation(email: string) {
    setRecent(email);
    fermer();
  }

  // Le lien d'un client, et son ouverture, ne changent pas d'un rendu à l'autre
  const adresseDe = useCallback(
    (id: string) =>
      adresseClients(chemin, FILTRES_PAR_DEFAUT, { mode: "client", id }),
    [chemin],
  );
  const ouvrirDernier = useRef(ouvrir);
  useEffect(() => {
    ouvrirDernier.current = ouvrir;
  });
  const ouvrirClient = useCallback(
    (id: string) => ouvrirDernier.current({ mode: "client", id }),
    [],
  );

  const actifs = filtresActifs(filtres);
  const motsCherches = filtresAppliques.recherche.trim();
  const boutonInviter = (
    <Button
      onClick={() => ouvrir({ mode: "invitation" })}
      className="h-10 shrink-0 px-4"
    >
      <UserPlus aria-hidden="true" />
      Inviter un client
    </Button>
  );

  return (
    <>
      <EnTeteClients
        action={
          <div className="flex flex-wrap gap-2">
            <BoutonActualiser />
            {clients.length > 0 ? boutonInviter : null}
          </div>
        }
      />

      {clients.length === 0 ? (
        <EtatVide icone={Users} titre="Aucun client pro pour l'instant">
          <p>
            Invitez un premier client&nbsp;: il recevra un e-mail pour activer
            son accès à l&apos;espace pro.
          </p>
          <div className="mt-4">{boutonInviter}</div>
        </EtatVide>
      ) : (
        <div className="flex flex-col gap-4">
          <FiltresClients
            filtres={filtres}
            onChanger={changerFiltres}
            onEffacer={effacerFiltres}
            parStatut={resultat.parStatut}
            nombreFord={resultat.ford}
            actifs={actifs}
            resume={
              actifs
                ? `${pluriel(resultat.clients.length, "client")} sur ${clients.length.toLocaleString("fr-FR")}`
                : pluriel(clients.length, "client")
            }
          />
          {liste.length > 0 ? (
            <ListeClients
              clients={liste}
              recent={recent}
              adresseDe={adresseDe}
              onOuvrir={ouvrirClient}
            />
          ) : (
            <EtatVide
              icone={SearchX}
              titre={
                motsCherches ? (
                  <>Aucun client ne correspond à «&nbsp;{motsCherches}&nbsp;»</>
                ) : (
                  "Aucun client ne correspond à ces filtres"
                )
              }
            >
              <p>
                Cherchez une raison sociale, un numéro client, une adresse
                e-mail, une ville ou un téléphone.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={effacerFiltres}
                className="mt-4"
              >
                Effacer les filtres
              </Button>
            </EtatVide>
          )}
        </div>
      )}

      <PanneauClient
        ref={panneau}
        cible={cible}
        clients={clients}
        onFermer={fermer}
        onFerme={apresFermeture}
        onInvite={apresInvitation}
        onEnregistre={setRecent}
      />
    </>
  );
}

// Ce qui a le focus (un clic sur un lien ne le lui donne pas dans Safari)
function elementActif() {
  const actif = document.activeElement;
  return actif instanceof HTMLElement && actif !== document.body ? actif : null;
}

// Le lien d'un client dans la liste (tableau ou cartes, selon la largeur)
function lienVisible(id: string | null) {
  if (!id) return null;
  const liens = document.querySelectorAll<HTMLElement>(
    `main a[data-client="${CSS.escape(id)}"]`,
  );
  return [...liens].find((lien) => lien.offsetParent !== null) ?? null;
}

// Sans entrée d'historique ; rien n'est écrit si l'adresse est déjà la bonne
function remplacerAdresse(adresse: string) {
  if (adresse !== window.location.pathname + window.location.search) {
    window.history.replaceState(null, "", adresse);
  }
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
