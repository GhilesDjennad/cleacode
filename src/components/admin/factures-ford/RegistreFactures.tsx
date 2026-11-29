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
import { FileStack, SearchX, type LucideIcon } from "lucide-react";
import { AFacturer } from "@/components/admin/factures-ford/AFacturer";
import { FiltresFactures } from "@/components/admin/factures-ford/FiltresFactures";
import {
  ListeFactures,
  idMoisCartes,
  idMoisTableau,
} from "@/components/admin/factures-ford/ListeFactures";
import { PanneauFacture } from "@/components/admin/factures-ford/PanneauFacture";
import { Button } from "@/components/ui/button";
import {
  AUCUN_FILTRE,
  adresseFactures,
  ancienLien,
  anneesDe,
  arrondir,
  filtrer,
  filtresActifs,
  formaterMontant,
  indexer,
  lireCible,
  lireFiltres,
  memeCible,
  pluriel,
  regrouperParMois,
  type Cible,
  type Filtres,
  type MoisAFacturer,
} from "@/lib/admin/affichageFacturesFord";
import type { FactureFord } from "@/lib/types/commande-ford";

type Props = {
  factures: FactureFord[];
  aFacturer: MoisAFacturer[];
};

// Les mois à facturer, puis les factures mois par mois, et le panneau d'une
// facture. Les filtres et la facture ouverte sont dans l'adresse, écrite
// directement dans l'historique : rien n'est redemandé au serveur, un
// rechargement retrouve la même vue, et le bouton Retour ferme le panneau.
export function RegistreFactures({ factures, aFacturer }: Props) {
  const parametres = useSearchParams();
  const chemin = usePathname();
  const [depart] = useState(() => ({
    filtres: lireFiltres(parametres),
    cible: lireCible(parametres),
    ancienLien: ancienLien(parametres),
  }));
  const [filtres, setFiltres] = useState<Filtres>(depart.filtres);
  const [cible, setCible] = useState<Cible>(depart.cible);
  // Le mois dont les factures viennent d'être créées, mis en évidence un instant
  const [recent, setRecent] = useState<string | null>(null);

  // Le panneau a sa propre entrée d'historique, ajoutée par la page : le
  // fermer, c'est revenir en arrière. Ouvert par l'adresse, il la remplace.
  const entreeAjoutee = useRef(false);
  const retourAttendu = useRef(false);
  // Ce qui avait le focus à l'ouverture, pour l'y ramener à la fermeture
  const declencheur = useRef<HTMLElement | null>(null);
  const derniereOuverte = useRef<string | null>(null);

  // La frappe reste fluide : la liste suit les filtres avec un temps de retard
  const filtresAppliques = useDeferredValue(filtres);
  const index = useMemo(() => indexer(factures), [factures]);
  const retenues = useMemo(
    () => filtrer(index, filtresAppliques),
    [index, filtresAppliques],
  );
  const mois = useMemo(() => regrouperParMois(retenues), [retenues]);
  const total = useMemo(
    () =>
      arrondir(
        retenues.reduce((somme, facture) => somme + facture.montantTotal, 0),
      ),
    [retenues],
  );

  // Chaque année, avec le nombre de factures qu'elle donnerait pour la recherche en cours
  const annees = useMemo(() => {
    const trouvees = filtrer(index, { ...filtresAppliques, annee: null });
    const liste = anneesDe(factures).map((annee) => ({
      annee,
      nombre: trouvees.filter((facture) =>
        facture.periode.startsWith(`${annee}-`),
      ).length,
    }));
    if (
      filtresAppliques.annee &&
      !liste.some(({ annee }) => annee === filtresAppliques.annee)
    ) {
      liste.push({ annee: filtresAppliques.annee, nombre: 0 });
    }
    return liste;
  }, [factures, index, filtresAppliques]);

  // --- L'adresse ---

  // L'ancien lien ?factureId=… est réécrit une fois, sans entrée d'historique
  useEffect(() => {
    if (depart.ancienLien)
      remplacerAdresse(adresseFactures(chemin, depart.filtres, depart.cible));
  }, [chemin, depart]);

  // Les filtres passent dans l'adresse à la pause de la frappe, sans créer
  // d'entrée d'historique
  useEffect(() => {
    const minuteur = setTimeout(() => {
      // Le panneau a sa propre entrée ; la page a peut-être déjà été quittée
      if (window.location.pathname !== chemin) return;
      if (lireCible(new URLSearchParams(window.location.search)) !== null)
        return;
      remplacerAdresse(adresseFactures(chemin, filtres, null));
    }, 300);
    return () => clearTimeout(minuteur);
  }, [chemin, filtres]);

  function changerFiltres(changement: Partial<Filtres>) {
    setFiltres((precedents) => ({ ...precedents, ...changement }));
  }

  function effacerFiltres() {
    setFiltres(AUCUN_FILTRE);
  }

  function ouvrir(suivante: Exclude<Cible, null>) {
    declencheur.current = elementActif();
    // L'entrée de la liste garde les filtres en cours, même tapés à l'instant
    remplacerAdresse(adresseFactures(chemin, filtres, null));
    window.history.pushState(
      null,
      "",
      adresseFactures(chemin, filtres, suivante),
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
        adresseFactures(chemin, filtres, null),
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
    if (cible) derniereOuverte.current = cible.id;
  }, [cible]);

  // Le panneau a quitté la page : si le focus s'est perdu en route (liste
  // relue pendant la fermeture), il revient sur la liste
  function apresFermeture() {
    const actif = document.activeElement;
    if (actif && actif !== document.body && actif.isConnected) return;
    const repli = declencheur.current?.isConnected
      ? declencheur.current
      : lienVisible(derniereOuverte.current);
    (
      repli ?? document.querySelector<HTMLElement>('main input[type="search"]')
    )?.focus();
  }

  useEffect(() => {
    if (!recent) return;
    const minuteur = setTimeout(() => setRecent(null), 2500);
    return () => clearTimeout(minuteur);
  }, [recent]);

  // Après une génération : le titre du mois dans la liste, sinon celui des factures
  const cibleApresGeneration = useCallback(
    (periode: string) =>
      visible(document.getElementById(idMoisTableau(periode))) ??
      visible(document.getElementById(idMoisCartes(periode))) ??
      document.getElementById("factures-titre"),
    [],
  );

  // Le lien d'une facture, et son ouverture, ne changent pas d'un rendu à l'autre
  const adresseDe = useCallback(
    (id: string) => adresseFactures(chemin, AUCUN_FILTRE, { id }),
    [chemin],
  );
  const ouvrirDernier = useRef(ouvrir);
  useEffect(() => {
    ouvrirDernier.current = ouvrir;
  });
  const ouvrirFacture = useCallback(
    (id: string) => ouvrirDernier.current({ id }),
    [],
  );

  const actifs = filtresActifs(filtres);
  const motsCherches = filtresAppliques.recherche.trim();
  const resume = actifs
    ? `${pluriel(retenues.length, "facture")} sur ${factures.length.toLocaleString("fr-FR")}, ${formaterMontant(total)}`
    : `${pluriel(factures.length, "facture")}, ${formaterMontant(total)} au total`;

  return (
    <>
      <AFacturer
        mois={aFacturer}
        onGeneree={setRecent}
        cibleApresGeneration={cibleApresGeneration}
      />

      <section aria-labelledby="factures-titre" className="flex flex-col gap-4">
        <h2
          id="factures-titre"
          tabIndex={-1}
          className="text-lg font-semibold tracking-tight outline-none"
        >
          Factures
        </h2>
        {factures.length === 0 ? (
          <EtatVide
            icone={FileStack}
            titre="Aucune facture FORD pour l'instant"
          >
            <p>
              Les factures se créent depuis «&nbsp;À facturer&nbsp;», une par
              client et par mois.
            </p>
          </EtatVide>
        ) : (
          <>
            <FiltresFactures
              filtres={filtres}
              onChanger={changerFiltres}
              onEffacer={effacerFiltres}
              annees={annees}
              resume={resume}
              actifs={actifs}
            />
            {mois.length > 0 ? (
              <ListeFactures
                mois={mois}
                recent={recent}
                adresseDe={adresseDe}
                onOuvrir={ouvrirFacture}
              />
            ) : (
              <EtatVide
                icone={SearchX}
                titre={
                  motsCherches ? (
                    <>
                      Aucune facture ne correspond à «&nbsp;{motsCherches}
                      &nbsp;»
                    </>
                  ) : (
                    "Aucune facture ne correspond à ces filtres"
                  )
                }
              >
                <p>
                  Cherchez une raison sociale ou un numéro client, ou choisissez
                  une autre année.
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
          </>
        )}
      </section>

      <PanneauFacture
        cible={cible}
        factures={factures}
        onFermer={fermer}
        onFerme={apresFermeture}
      />
    </>
  );
}

// Ce qui a le focus (un clic sur un lien ne le lui donne pas dans Safari)
function elementActif() {
  const actif = document.activeElement;
  return actif instanceof HTMLElement && actif !== document.body ? actif : null;
}

function visible(element: HTMLElement | null) {
  return element?.checkVisibility() ? element : null;
}

// Le lien d'une facture dans la liste (tableau ou cartes, selon la largeur)
function lienVisible(id: string | null) {
  if (!id) return null;
  const liens = document.querySelectorAll<HTMLElement>(
    `main a[data-facture="${CSS.escape(id)}"]`,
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
      <h3 className="mt-4 font-semibold text-balance">{titre}</h3>
      <div className="mt-1 flex max-w-md flex-col items-center text-sm text-pretty text-muted-foreground">
        {children}
      </div>
    </div>
  );
}
