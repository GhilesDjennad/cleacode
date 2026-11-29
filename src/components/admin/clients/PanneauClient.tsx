"use client";

import {
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type Ref,
  type RefObject,
} from "react";
import { SearchX, X } from "lucide-react";
import {
  FicheClient,
  type Historique,
  type PoigneeFiche,
} from "@/components/admin/clients/FicheClient";
import {
  FormulaireClient,
  type PoigneeFormulaire,
} from "@/components/admin/clients/FormulaireClient";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { memeCible, type Cible } from "@/lib/admin/filtresClients";
import { verifierDependancesClient } from "@/lib/clients/actions";
import type { Client } from "@/lib/types/client";

export type PoigneePanneau = {
  // Le bouton Retour du navigateur veut fermer le panneau : true s'il reste
  // ouvert (saisie non enregistrée, envoi en cours)
  retenir: () => boolean;
};

type PoigneeContenu = PoigneePanneau & {
  // Échap, clic à côté : ferme, ou demande d'abord
  demanderFermeture: () => void;
};

type Affichage = {
  cible: Cible;
  // Chaque ouverture repart d'un contenu neuf
  ouverture: number;
  ouvert: boolean;
};

type Props = {
  ref?: Ref<PoigneePanneau>;
  cible: Cible;
  clients: Client[];
  onFermer: () => void;
  // Le panneau a quitté la page (après son animation)
  onFerme: () => void;
  onInvite: (email: string) => void;
  onEnregistre: (id: string) => void;
};

export function PanneauClient({
  ref,
  cible,
  clients,
  onFermer,
  onFerme,
  onInvite,
  onEnregistre,
}: Props) {
  const ouvert = cible !== null;
  // Pendant l'animation de fermeture, le panneau garde ce qu'il montrait
  const [affichage, setAffichage] = useState<Affichage>(() => ({
    cible,
    ouverture: 0,
    ouvert,
  }));
  if (
    ouvert !== affichage.ouvert ||
    (ouvert && !memeCible(cible, affichage.cible))
  ) {
    setAffichage({
      cible: cible ?? affichage.cible,
      ouverture: ouvert ? affichage.ouverture + 1 : affichage.ouverture,
      ouvert,
    });
  }
  const affichee = affichage.cible;

  // Le client montré est celui de la liste, à jour après chaque
  // enregistrement ; s'il vient d'être supprimé, le dernier connu
  const trouve =
    affichee?.mode === "client"
      ? (clients.find((client) => String(client.id) === affichee.id) ?? null)
      : null;
  const [dernier, setDernier] = useState(trouve);
  if (trouve && trouve !== dernier) setDernier(trouve);
  const client = trouve ?? (ouvert ? null : dernier);

  const contenu = useRef<PoigneeContenu>(null);
  // À l'ouverture : le premier champ d'une invitation, sinon le titre
  const titre = useRef<HTMLHeadingElement>(null);
  const premierChamp = useRef<HTMLInputElement>(null);
  useImperativeHandle(
    ref,
    () => ({ retenir: () => contenu.current?.retenir() ?? false }),
    [],
  );

  // Retiré de la page juste après la fin de l'animation de fermeture : on
  // attend qu'il soit parti (et le focus rendu) avant de prévenir la liste
  const popup = useRef<HTMLDivElement>(null);
  function quandFerme() {
    let images = 0;
    const attendre = () => {
      if (popup.current && images++ < 30) requestAnimationFrame(attendre);
      else onFerme();
    };
    requestAnimationFrame(attendre);
  }

  const invitation = affichee?.mode === "invitation";

  return (
    <Sheet
      open={ouvert}
      onOpenChange={(ouvrir, details) => {
        if (ouvrir) return;
        // Échap referme d'abord la liste des adresses proposées
        if (
          details.reason === "escape-key" &&
          (details.event.defaultPrevented || listeAdressesOuverte())
        )
          return;
        if (contenu.current) contenu.current.demanderFermeture();
        else onFermer();
      }}
      onOpenChangeComplete={(ouvrir) => {
        if (!ouvrir) quandFerme();
      }}
    >
      <SheetContent
        ref={popup}
        side="right"
        showCloseButton={false}
        initialFocus={invitation ? premierChamp : titre}
        className="gap-0 p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-xl"
      >
        {affichee === null ? null : affichee.mode === "invitation" ? (
          <FormulaireClient
            key={affichage.ouverture}
            ref={contenu}
            client={null}
            clients={clients}
            refTitre={titre}
            refPremierChamp={premierChamp}
            onFermer={onFermer}
            onAnnuler={onFermer}
            onTermine={onInvite}
          />
        ) : client ? (
          <DossierClient
            key={affichage.ouverture}
            ref={contenu}
            client={client}
            clients={clients}
            titre={titre}
            premierChamp={premierChamp}
            onFermer={onFermer}
            onEnregistre={onEnregistre}
          />
        ) : (
          <Introuvable titre={titre} onFermer={onFermer} />
        )}
      </SheetContent>
    </Sheet>
  );
}

// Le champ qui a le focus est une liste de propositions ouverte
function listeAdressesOuverte() {
  const actif = document.activeElement;
  return (
    actif?.getAttribute("role") === "combobox" &&
    actif.getAttribute("aria-expanded") === "true"
  );
}

type PropsDossier = {
  ref: Ref<PoigneeContenu>;
  client: Client;
  clients: Client[];
  titre: RefObject<HTMLHeadingElement | null>;
  premierChamp: RefObject<HTMLInputElement | null>;
  onFermer: () => void;
  onEnregistre: (id: string) => void;
};

// Un client : sa fiche, ou le formulaire pour la modifier
function DossierClient({
  ref,
  client,
  clients,
  titre,
  premierChamp,
  onFermer,
  onEnregistre,
}: PropsDossier) {
  const [vue, setVue] = useState<"fiche" | "modification">("fiche");
  const [historique, setHistorique] = useState<Historique>({ etat: "lecture" });
  const [lecture, setLecture] = useState(0);
  const fiche = useRef<PoigneeFiche>(null);
  const formulaire = useRef<PoigneeFormulaire>(null);
  const boutonModifier = useRef<HTMLButtonElement>(null);
  // De retour sur la fiche, le focus va à « Modifier »
  const focusModifier = useRef(false);
  const idClient = client.id;

  useImperativeHandle(ref, () => {
    const actif = () => (vue === "fiche" ? fiche.current : formulaire.current);
    return {
      demanderFermeture: () => {
        const poignee = actif();
        if (poignee) poignee.demanderFermeture();
        else onFermer();
      },
      retenir: () => actif()?.retenir() ?? false,
    };
  }, [vue, onFermer]);

  // Les commandes et factures du client, lues une fois par ouverture (et à
  // nouveau sur demande, après un échec)
  useEffect(() => {
    let abandonne = false;
    verifierDependancesClient(idClient).then(
      (lu) => {
        if (!abandonne)
          setHistorique({
            etat: "lu",
            commandes: lu.commandes,
            factures: lu.factures,
          });
      },
      () => {
        if (!abandonne) setHistorique({ etat: "erreur" });
      },
    );
    return () => {
      abandonne = true;
    };
  }, [idClient, lecture]);

  // Dans la même mise à jour que la vue : le focus ne passe jamais par le
  // panneau lui-même (Base UI y ramène un focus perdu)
  useLayoutEffect(() => {
    if (vue !== "fiche" || !focusModifier.current) return;
    focusModifier.current = false;
    boutonModifier.current?.focus();
  }, [vue]);

  function relireHistorique() {
    setHistorique({ etat: "lecture" });
    setLecture((precedente) => precedente + 1);
  }

  // Annuler la modification : retour à la fiche
  function revenirALaFiche() {
    focusModifier.current = true;
    setVue("fiche");
  }

  return vue === "fiche" ? (
    <FicheClient
      ref={fiche}
      client={client}
      historique={historique}
      onRelireHistorique={relireHistorique}
      refTitre={titre}
      refModifier={boutonModifier}
      onModifier={() => setVue("modification")}
      onFermer={onFermer}
    />
  ) : (
    <FormulaireClient
      ref={formulaire}
      client={client}
      clients={clients}
      refTitre={titre}
      refPremierChamp={premierChamp}
      onFermer={onFermer}
      onAnnuler={revenirALaFiche}
      onTermine={() => {
        // Appelé dans la transition du rafraîchissement : la fiche revient
        // avec les nouvelles données
        focusModifier.current = true;
        setVue("fiche");
        onEnregistre(String(idClient));
      }}
    />
  );
}

function Introuvable({
  titre,
  onFermer,
}: {
  titre: RefObject<HTMLHeadingElement | null>;
  onFermer: () => void;
}) {
  return (
    <>
      <SheetHeader className="flex-row items-start gap-3 border-b px-5 py-4 sm:px-6">
        <div className="min-w-0 flex-1">
          <SheetTitle
            ref={titre}
            tabIndex={-1}
            className="text-lg font-semibold outline-none"
          >
            Client introuvable
          </SheetTitle>
          <SheetDescription>
            Ce lien ne mène à aucun client pro.
          </SheetDescription>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onFermer}
          className="-mt-1 -mr-2 shrink-0"
        >
          <X aria-hidden="true" />
          <span className="sr-only">Fermer</span>
        </Button>
      </SheetHeader>
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-12 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-muted">
          <SearchX
            className="size-5 text-muted-foreground"
            aria-hidden="true"
          />
        </span>
        <p className="max-w-sm text-sm text-pretty text-muted-foreground">
          Ce client a peut-être été supprimé, ou l&apos;adresse est incomplète.
        </p>
        <Button type="button" variant="outline" onClick={onFermer}>
          Revenir à la liste
        </Button>
      </div>
    </>
  );
}
