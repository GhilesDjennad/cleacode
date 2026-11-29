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
import { PackageOpen, SearchX, type LucideIcon } from "lucide-react";
import { FiltresCommandesFord } from "@/components/admin/commandes-ford/FiltresCommandesFord";
import {
  ListeCommandesFord,
  idMoisCartes,
  idMoisTableau,
} from "@/components/admin/commandes-ford/ListeCommandesFord";
import { PanneauCommandeFord } from "@/components/admin/commandes-ford/PanneauCommandeFord";
import { Button } from "@/components/ui/button";
import {
  AUCUN_FILTRE,
  adresseCommandes,
  anneesDe,
  arrondir,
  filtrer,
  filtresActifs,
  formaterMontant,
  indexer,
  lireCible,
  lireFiltres,
  memeCible,
  moisAMontrer,
  pluriel,
  regrouperParMois,
  type Cible,
  type CommandeFordAdmin,
  type Filtres,
} from "@/lib/admin/affichageCommandesFord";

type Props = {
  commandes: CommandeFordAdmin[];
  // Le jour de la lecture : « Aujourd'hui » et « Hier » en partent
  aujourdhui: string;
};

// Des mois entiers sont montrés jusqu'à au moins ce nombre de commandes ;
// « Afficher les mois précédents » en ajoute autant
const PALIER = 100;

// Les commandes mois par mois, et le panneau d'une commande. Les filtres et
// la commande ouverte sont dans l'adresse, écrite directement dans
// l'historique : rien n'est redemandé au serveur, un rechargement retrouve la
// même vue, et le bouton Retour ferme le panneau.
export function RegistreCommandesFord({ commandes, aujourdhui }: Props) {
  const parametres = useSearchParams();
  const chemin = usePathname();
  const [depart] = useState(() => ({
    filtres: lireFiltres(parametres),
    cible: lireCible(parametres),
  }));
  const [filtres, setFiltres] = useState<Filtres>(depart.filtres);
  const [cible, setCible] = useState<Cible>(depart.cible);

  // Le panneau a sa propre entrée d'historique, ajoutée par la page : le
  // fermer, c'est revenir en arrière. Ouvert par l'adresse, il la remplace.
  const entreeAjoutee = useRef(false);
  const retourAttendu = useRef(false);
  // Ce qui avait le focus à l'ouverture, pour l'y ramener à la fermeture
  const declencheur = useRef<HTMLElement | null>(null);
  const derniereOuverte = useRef<string | null>(null);

  // La frappe reste fluide : la liste suit les filtres avec un temps de retard
  const filtresAppliques = useDeferredValue(filtres);
  const index = useMemo(() => indexer(commandes), [commandes]);
  const retenues = useMemo(
    () => filtrer(index, filtresAppliques),
    [index, filtresAppliques],
  );
  const mois = useMemo(() => regrouperParMois(retenues), [retenues]);
  const total = useMemo(
    () =>
      arrondir(retenues.reduce((somme, commande) => somme + commande.total, 0)),
    [retenues],
  );

  // Chaque état de facturation, avec le nombre de commandes qu'il donnerait
  // avec les autres filtres
  const parEtat = useMemo(() => {
    const trouvees = filtrer(index, { ...filtresAppliques, facturation: null });
    const aFacturer = trouvees.filter(
      (commande) => commande.factureId === null,
    ).length;
    return {
      toutes: trouvees.length,
      "a-facturer": aFacturer,
      facturees: trouvees.length - aFacturer,
    };
  }, [index, filtresAppliques]);

  // Chaque année, avec le nombre de commandes qu'elle donnerait avec les autres filtres
  const annees = useMemo(() => {
    const trouvees = filtrer(index, { ...filtresAppliques, annee: null });
    const liste = anneesDe(commandes).map((annee) => ({
      annee,
      nombre: trouvees.filter((commande) =>
        commande.periode.startsWith(`${annee}-`),
      ).length,
    }));
    if (
      filtresAppliques.annee &&
      !liste.some(({ annee }) => annee === filtresAppliques.annee)
    ) {
      liste.push({ annee: filtresAppliques.annee, nombre: 0 });
    }
    return liste;
  }, [commandes, index, filtresAppliques]);

  // Les mois montrés : un palier de plus à chaque « Afficher les mois
  // précédents », un seul quand les filtres changent
  const [paliers, setPaliers] = useState({ pour: filtresAppliques, nombre: 1 });
  const nombrePaliers = paliers.pour === filtresAppliques ? paliers.nombre : 1;
  const montres = moisAMontrer(mois, PALIER * nombrePaliers);
  const moisMontres = useMemo(() => mois.slice(0, montres), [mois, montres]);
  const plusAnciennes = useMemo(
    () =>
      mois
        .slice(montres)
        .reduce((somme, groupe) => somme + groupe.commandes.length, 0),
    [mois, montres],
  );
  // Le premier mois ajouté, qui reçoit le focus une fois affiché
  const moisAjoute = useRef<string | null>(null);

  function afficherMoisPrecedents() {
    moisAjoute.current = mois[montres]?.periode ?? null;
    setPaliers({ pour: filtresAppliques, nombre: nombrePaliers + 1 });
  }

  useEffect(() => {
    const periode = moisAjoute.current;
    if (!periode) return;
    moisAjoute.current = null;
    (
      visible(document.getElementById(idMoisTableau(periode))) ??
      visible(document.getElementById(idMoisCartes(periode)))
    )?.focus();
  });

  // --- L'adresse ---

  // Les filtres passent dans l'adresse à la pause de la frappe, sans créer
  // d'entrée d'historique
  useEffect(() => {
    const minuteur = setTimeout(() => {
      // Le panneau a sa propre entrée ; la page a peut-être déjà été quittée
      if (window.location.pathname !== chemin) return;
      if (lireCible(new URLSearchParams(window.location.search)) !== null)
        return;
      remplacerAdresse(adresseCommandes(chemin, filtres, null));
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
    remplacerAdresse(adresseCommandes(chemin, filtres, null));
    window.history.pushState(
      null,
      "",
      adresseCommandes(chemin, filtres, suivante),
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
        adresseCommandes(chemin, filtres, null),
      );
    }
  }

  // Depuis le panneau : la liste ne garde que les commandes de ce client
  function filtrerClient(numeroClient: string) {
    setFiltres({ ...AUCUN_FILTRE, recherche: numeroClient });
    fermer();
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

  // Le lien d'une commande, et son ouverture, ne changent pas d'un rendu à l'autre
  const adresseDe = useCallback(
    (id: string) => adresseCommandes(chemin, AUCUN_FILTRE, { id }),
    [chemin],
  );
  const ouvrirDernier = useRef(ouvrir);
  useEffect(() => {
    ouvrirDernier.current = ouvrir;
  });
  const ouvrirCommande = useCallback(
    (id: string) => ouvrirDernier.current({ id }),
    [],
  );

  const actifs = filtresActifs(filtres);
  const motsCherches = filtresAppliques.recherche.trim();
  const resume = actifs
    ? `${pluriel(retenues.length, "commande")} sur ${commandes.length.toLocaleString("fr-FR")}, ${formaterMontant(total)}`
    : `${pluriel(commandes.length, "commande")}, ${formaterMontant(total)} au total`;

  return (
    <>
      <div className="flex flex-col gap-4">
        {commandes.length === 0 ? (
          <EtatVide
            icone={PackageOpen}
            titre="Aucune commande FORD pour l'instant"
          >
            <p>
              Les commandes que vos clients pro passent dans le catalogue FORD
              s&apos;afficheront ici.
            </p>
          </EtatVide>
        ) : (
          <>
            <FiltresCommandesFord
              filtres={filtres}
              onChanger={changerFiltres}
              onEffacer={effacerFiltres}
              parEtat={parEtat}
              annees={annees}
              resume={resume}
              actifs={actifs}
            />
            {mois.length > 0 ? (
              <>
                <ListeCommandesFord
                  mois={moisMontres}
                  aujourdhui={aujourdhui}
                  adresseDe={adresseDe}
                  onOuvrir={ouvrirCommande}
                />
                {plusAnciennes > 0 ? (
                  <div className="flex flex-col items-center gap-2 pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={afficherMoisPrecedents}
                    >
                      Afficher les mois précédents
                    </Button>
                    <p className="text-sm text-muted-foreground tabular-nums">
                      Encore{" "}
                      {pluriel(
                        plusAnciennes,
                        "commande plus ancienne",
                        "commandes plus anciennes",
                      )}
                    </p>
                  </div>
                ) : null}
              </>
            ) : (
              <EtatVide
                icone={SearchX}
                titre={
                  motsCherches ? (
                    <>
                      Aucune commande ne correspond à «&nbsp;{motsCherches}
                      &nbsp;»
                    </>
                  ) : (
                    "Aucune commande ne correspond à ces filtres"
                  )
                }
              >
                <p>
                  Cherchez un client, un numéro client ou une référence, ou
                  changez la facturation ou l&apos;année.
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
      </div>

      <PanneauCommandeFord
        cible={cible}
        commandes={commandes}
        aujourdhui={aujourdhui}
        onFermer={fermer}
        onFerme={apresFermeture}
        onFiltrerClient={filtrerClient}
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

// Le lien d'une commande dans la liste (tableau ou cartes, selon la largeur)
function lienVisible(id: string | null) {
  if (!id) return null;
  const liens = document.querySelectorAll<HTMLElement>(
    `main a[data-commande="${CSS.escape(id)}"]`,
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
