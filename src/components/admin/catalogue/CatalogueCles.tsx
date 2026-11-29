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
import { KeyRound, Plus, SearchX, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { EnTeteCatalogue } from "@/components/admin/catalogue/EnTeteCatalogue";
import { FiltresCatalogue } from "@/components/admin/catalogue/FiltresCatalogue";
import { ListeCles } from "@/components/admin/catalogue/ListeCles";
import {
  PanneauCle,
  type PoigneePanneau,
} from "@/components/admin/catalogue/PanneauCle";
import { Button } from "@/components/ui/button";
import {
  AUCUN_FILTRE,
  adresseCatalogue,
  filtrer,
  filtresActifs,
  indexer,
  lireCible,
  lireFiltres,
  marquesDu,
  memeCible,
  pluriel,
  valeursDistinctes,
  type Cible,
  type Filtres,
} from "@/lib/admin/filtresCatalogue";
import type {
  AttestationProposee,
  CleAdmin,
} from "@/lib/admin/reglesCatalogue";

type Props = {
  cles: CleAdmin[];
  attestations: AttestationProposee[] | null;
};

// La liste du catalogue et le panneau d'une clé. Les filtres et la clé
// ouverte sont dans l'adresse, écrite directement dans l'historique : rien
// n'est redemandé au serveur, un rechargement retrouve la même vue, et le
// bouton Retour ferme le panneau.
export function CatalogueCles({ cles, attestations }: Props) {
  const parametres = useSearchParams();
  const chemin = usePathname();
  const [filtres, setFiltres] = useState(() => lireFiltres(parametres));
  const [cible, setCible] = useState(() => lireCible(parametres));
  // La clé qui vient d'être enregistrée, mise en évidence un instant
  const [recente, setRecente] = useState<string | null>(null);

  const panneau = useRef<PoigneePanneau>(null);
  // Le panneau a sa propre entrée d'historique, ajoutée par la page : le
  // fermer, c'est revenir en arrière. Ouvert par l'adresse, il la remplace.
  const entreeAjoutee = useRef(false);
  const retourAttendu = useRef(false);
  // Ce qui avait le focus à l'ouverture, pour l'y ramener à la fermeture
  const declencheur = useRef<HTMLElement | null>(null);
  const dernierOuvert = useRef<string | null>(null);

  // La frappe reste fluide : la liste suit les filtres avec un temps de retard,
  // et n'est pas redessinée tant qu'ils n'ont pas changé
  const filtresAppliques = useDeferredValue(filtres);
  const index = useMemo(() => indexer(cles), [cles]);
  const resultat = useMemo(
    () => filtrer(index, filtresAppliques),
    [index, filtresAppliques],
  );

  const marques = useMemo(() => {
    const noms = marquesDu(cles);
    if (filtres.marque && !noms.includes(filtres.marque))
      noms.push(filtres.marque);
    return noms.map((nom) => ({
      nom,
      nombre: resultat.parMarque.get(nom) ?? 0,
    }));
  }, [cles, filtres.marque, resultat]);

  const suggestions = useMemo(
    () => ({
      marques: valeursDistinctes(
        cles.flatMap((cle) => [cle.marquePrincipale, cle.marqueAlternative]),
      ),
      delais: valeursDistinctes(cles.map((cle) => cle.delaiLivraison)),
    }),
    [cles],
  );
  const referencesPrises = useMemo(
    () => new Set(cles.map((cle) => cle.reference.toUpperCase())),
    [cles],
  );

  // --- L'adresse ---

  // Les filtres passent dans l'adresse à la pause de la frappe, sans créer
  // d'entrée d'historique
  useEffect(() => {
    const minuteur = setTimeout(() => {
      // Le panneau a sa propre entrée ; la page a peut-être déjà été quittée
      if (window.location.pathname !== chemin) return;
      if (lireCible(new URLSearchParams(window.location.search)) !== null)
        return;
      remplacerAdresse(adresseCatalogue(chemin, filtres, null));
    }, 300);
    return () => clearTimeout(minuteur);
  }, [chemin, filtres]);

  function changerFiltres(changement: Partial<Filtres>) {
    setFiltres((precedents) => ({ ...precedents, ...changement }));
  }

  function ouvrir(suivante: Exclude<Cible, null>) {
    declencheur.current = elementActif();
    // L'entrée de la liste garde les filtres en cours, même tapés à l'instant
    remplacerAdresse(adresseCatalogue(chemin, filtres, null));
    window.history.pushState(
      null,
      "",
      adresseCatalogue(chemin, filtres, suivante),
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
        adresseCatalogue(chemin, filtres, null),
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
          adresseCatalogue(chemin, filtres, cible),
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
    if (cible?.mode === "cle") dernierOuvert.current = cible.reference;
  }, [cible]);

  // Le panneau a quitté la page : si le focus s'est perdu en route (liste
  // relue pendant la fermeture, clé supprimée), il revient sur la liste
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
    if (!recente) return;
    const minuteur = setTimeout(() => setRecente(null), 2500);
    return () => clearTimeout(minuteur);
  }, [recente]);

  function apresEnregistrement(reference: string, nouvelle: boolean) {
    toast.success(
      nouvelle
        ? `La clé ${reference} est ajoutée au catalogue.`
        : `La clé ${reference} est enregistrée.`,
    );
    setRecente(reference);
    fermer();
  }

  function apresSuppression(reference: string) {
    toast.success(`La clé ${reference} est retirée du catalogue.`);
    fermer();
  }

  function effacerFiltres() {
    changerFiltres(AUCUN_FILTRE);
  }

  // Le lien d'une clé, et son ouverture, ne changent pas d'un rendu à l'autre
  const adresseDe = useCallback(
    (reference: string) =>
      adresseCatalogue(chemin, AUCUN_FILTRE, { mode: "cle", reference }),
    [chemin],
  );
  const ouvrirDernier = useRef(ouvrir);
  useEffect(() => {
    ouvrirDernier.current = ouvrir;
  });
  const ouvrirCle = useCallback(
    (reference: string) => ouvrirDernier.current({ mode: "cle", reference }),
    [],
  );

  const actifs = filtresActifs(filtres);
  const motsCherches = filtresAppliques.recherche.trim();

  return (
    <>
      <EnTeteCatalogue
        action={
          cles.length > 0 ? (
            <Button
              onClick={() => ouvrir({ mode: "ajout" })}
              className="shrink-0"
            >
              <Plus aria-hidden="true" />
              Ajouter une clé
            </Button>
          ) : null
        }
      />

      {cles.length === 0 ? (
        <EtatVide icone={KeyRound} titre="Le catalogue est vide">
          <p>
            Ajoutez une première clé&nbsp;: elle sera aussitôt proposée sur le
            site.
          </p>
          <Button onClick={() => ouvrir({ mode: "ajout" })} className="mt-4">
            <Plus aria-hidden="true" />
            Ajouter une clé
          </Button>
        </EtatVide>
      ) : (
        <div className="flex flex-col gap-4">
          <FiltresCatalogue
            filtres={filtres}
            onChanger={changerFiltres}
            onEffacer={effacerFiltres}
            marques={marques}
            nombreSansPhoto={resultat.sansPhoto}
            nombreARevoir={resultat.aRevoir}
            actifs={actifs}
            resume={
              actifs
                ? `${pluriel(resultat.cles.length, "clé")} sur ${cles.length}`
                : pluriel(cles.length, "clé")
            }
          />
          {resultat.cles.length > 0 ? (
            <ListeCles
              cles={resultat.cles}
              recente={recente}
              adresseDe={adresseDe}
              onOuvrir={ouvrirCle}
            />
          ) : (
            <EtatVide
              icone={SearchX}
              titre={
                motsCherches ? (
                  <>Aucune clé ne correspond à «&nbsp;{motsCherches}&nbsp;»</>
                ) : (
                  "Aucune clé ne correspond à ces filtres"
                )
              }
            >
              <p>
                Cherchez une partie de la référence ou du modèle, ou retirez un
                filtre.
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

      <PanneauCle
        ref={panneau}
        cible={cible}
        cles={cles}
        attestations={attestations}
        suggestions={suggestions}
        referencesPrises={referencesPrises}
        onFermer={fermer}
        onFerme={apresFermeture}
        onEnregistree={apresEnregistrement}
        onSupprimee={apresSuppression}
      />
    </>
  );
}

// Ce qui a le focus (un clic sur un lien ne le lui donne pas dans Safari)
function elementActif() {
  const actif = document.activeElement;
  return actif instanceof HTMLElement && actif !== document.body ? actif : null;
}

// Le lien d'une clé dans la liste (tableau ou cartes, selon la largeur)
function lienVisible(reference: string | null) {
  if (!reference) return null;
  const liens = document.querySelectorAll<HTMLElement>(
    `main a[data-cle="${CSS.escape(reference)}"]`,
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
