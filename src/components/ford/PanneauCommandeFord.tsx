"use client";

import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CircleCheck, ShoppingCart, Trash2, X } from "lucide-react";
import { ChampQuantite } from "@/components/ford/ChampQuantite";
import { useOuvertureCommande } from "@/components/ford/OuvertureCommandeFord";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { formaterPrix } from "@/lib/catalogue/formaterPrix";
import { creerCommandeFord } from "@/lib/ford/actions";
import {
  getLigneFordId,
  useCartFord,
  type CartFordLine,
} from "@/lib/ford/CartFordContext";
import {
  ADRESSE_CATALOGUE_FORD,
  lireRetourCatalogueFord,
} from "@/lib/ford/retourCatalogueFord";
import { cn } from "@/lib/utils";

type ErreurEnvoi = {
  texte: string;
  reconnexion: boolean;
  // Pas une panne : la commande a changé, le client relit puis confirme
  aConfirmer?: boolean;
};

// L'envoi se fait en deux temps : « Envoyer la commande », puis « Confirmer
// l'envoi » avec le total sous les yeux (la commande sera facturée)
type Etape =
  | { nom: "revue" }
  | { nom: "confirmation"; erreur: ErreurEnvoi | null }
  | { nom: "envoi" }
  | { nom: "envoyee"; total: number };

// Les messages de creerCommandeFord, redits pour le client
const ERREURS = new Map<string, ErreurEnvoi>([
  [
    "Accès refusé.",
    {
      texte:
        "Votre session a expiré. Reconnectez-vous, puis envoyez à nouveau la commande.",
      reconnexion: true,
    },
  ],
  [
    "Panier invalide.",
    {
      texte:
        "La commande n'a pas pu être lue : vérifiez les quantités (de 1 à 999 par référence), puis réessayez.",
      reconnexion: false,
    },
  ],
]);

const ERREUR_SERVEUR: ErreurEnvoi = {
  texte: "La commande n'a pas pu être enregistrée. Réessayez dans un instant.",
  reconnexion: false,
};

const ERREUR_RESEAU: ErreurEnvoi = {
  texte:
    "La commande n'est pas partie : la connexion a été interrompue. Vérifiez votre connexion, puis réessayez.",
  reconnexion: false,
};

// La commande ne correspond plus au catalogue : dire ce qui a changé
function decrireChangement(
  lignes: CartFordLine[],
  prixActuels: Record<string, number>,
): ErreurEnvoi {
  const retirees = lignes
    .filter(({ produit }) => prixActuels[produit.id] === undefined)
    .map(({ produit }) => produit.referenceCleacode);
  const prixChanges = lignes.some(
    ({ produit }) =>
      prixActuels[produit.id] !== undefined &&
      prixActuels[produit.id] !== produit.prix,
  );

  const textes: string[] = [];
  if (retirees.length === 1) {
    textes.push(
      `La clé ${retirees[0]} n'est plus au catalogue : retirez-la, puis confirmez l'envoi.`,
    );
  } else if (retirees.length > 1) {
    textes.push(
      `Les clés ${retirees.join(", ")} ne sont plus au catalogue : retirez-les, puis confirmez l'envoi.`,
    );
  }
  if (prixChanges || retirees.length === 0) {
    textes.push(
      "Les prix ont changé depuis l'ajout à votre commande : vérifiez le nouveau total avant de confirmer.",
    );
  }
  return { texte: textes.join(" "), reconnexion: false, aConfirmer: true };
}

const lienTexte =
  "rounded-sm font-medium text-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

// Un numéro de téléphone ne se coupe pas en fin de ligne
const lienTelephone = cn(lienTexte, "whitespace-nowrap tabular-nums");

type Focus = "envoyer" | "confirmer" | "succes" | { ligne: number };

function compter(nombre: number, mot: string) {
  return `${nombre} ${mot}${nombre > 1 ? "s" : ""}`;
}

export function PanneauCommandeFord() {
  const chemin = usePathname();
  const { ouvert, changer } = useOuvertureCommande();
  const { lignes, modifierQuantite, actualiser, supprimer, total, vider } =
    useCartFord();
  const [etape, setEtape] = useState<Etape>({ nom: "revue" });
  const [annonce, setAnnonce] = useState("");
  const envoiEnCours = useRef(false);

  const titre = useRef<HTMLHeadingElement>(null);
  const liste = useRef<HTMLUListElement>(null);
  const boutonEnvoyer = useRef<HTMLButtonElement>(null);
  const boutonConfirmer = useRef<HTMLButtonElement>(null);
  const titreSucces = useRef<HTMLHeadingElement>(null);
  const aFocaliser = useRef<Focus | null>(null);

  const envoi = etape.nom === "envoi";
  const pieces = lignes.reduce((somme, ligne) => somme + ligne.quantite, 0);

  // Le focus va à ce qui remplace l'élément qui l'avait : le bouton suivant,
  // la ligne suivante, le message de réussite. Avant l'affichage : sinon le
  // panneau, voyant le focus perdu, le reprendrait pour lui-même.
  useLayoutEffect(() => {
    const cible = aFocaliser.current;
    aFocaliser.current = null;
    if (cible === null) return;
    if (cible === "envoyer") boutonEnvoyer.current?.focus();
    else if (cible === "confirmer") boutonConfirmer.current?.focus();
    else if (cible === "succes") titreSucces.current?.focus();
    else {
      const boutons =
        liste.current?.querySelectorAll<HTMLElement>("[data-retirer]") ?? [];
      const suivant = boutons[Math.min(cible.ligne, boutons.length - 1)];
      (suivant ?? titre.current)?.focus();
    }
  });

  function changerOuverture(ouvrir: boolean) {
    // Pendant l'envoi, le panneau reste ouvert : la réponse doit être vue
    if (!ouvrir && envoiEnCours.current) return;
    changer(ouvrir);
  }

  function demanderConfirmation() {
    aFocaliser.current = "confirmer";
    setEtape({ nom: "confirmation", erreur: null });
  }

  function annulerConfirmation() {
    aFocaliser.current = "envoyer";
    setEtape({ nom: "revue" });
  }

  async function envoyer() {
    if (envoiEnCours.current) return;
    envoiEnCours.current = true;
    setEtape({ nom: "envoi" });
    try {
      const resultat = await creerCommandeFord(
        lignes.map((ligne) => ({
          cleFordId: ligne.produit.id,
          quantite: ligne.quantite,
        })),
        total,
      );
      if (!resultat.success && resultat.prixActuels) {
        setEtape({
          nom: "confirmation",
          erreur: decrireChangement(lignes, resultat.prixActuels),
        });
        actualiser(resultat.prixActuels);
        return;
      }
      if (!resultat.success) {
        setEtape({
          nom: "confirmation",
          erreur: ERREURS.get(resultat.message) ?? ERREUR_SERVEUR,
        });
        return;
      }
      aFocaliser.current = "succes";
      setEtape({ nom: "envoyee", total: resultat.total });
      vider();
    } catch {
      setEtape({ nom: "confirmation", erreur: ERREUR_RESEAU });
    } finally {
      envoiEnCours.current = false;
    }
  }

  function retirer(ligne: CartFordLine, rang: number) {
    aFocaliser.current = { ligne: rang };
    supprimer(getLigneFordId(ligne));
    // Un message qui demandait de retirer cette clé n'a plus lieu d'être
    if (etape.nom === "confirmation")
      setEtape({ nom: "confirmation", erreur: null });
    setAnnonce(`Retiré de la commande : ${ligne.produit.referenceCleacode}.`);
  }

  const description =
    etape.nom === "envoyee"
      ? "Envoyée à la boutique"
      : lignes.length === 0
        ? "Aucune clé pour l'instant"
        : `${compter(lignes.length, "référence")}, ${compter(pieces, "pièce")}`;

  return (
    <Sheet
      open={ouvert}
      onOpenChange={changerOuverture}
      onOpenChangeComplete={(ouvrir) => {
        // Rouvert plus tard, le panneau repart de la liste
        if (ouvrir) return;
        setEtape({ nom: "revue" });
        setAnnonce("");
      }}
    >
      <SheetContent
        side="right"
        showCloseButton={false}
        initialFocus={titre}
        className="gap-0 p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-md"
      >
        <SheetHeader className="flex-row items-start justify-between gap-4 border-b px-5 py-4">
          <div className="min-w-0">
            <SheetTitle
              ref={titre}
              tabIndex={-1}
              className="text-lg font-semibold outline-none"
            >
              Votre commande
            </SheetTitle>
            <SheetDescription>{description}</SheetDescription>
          </div>
          <SheetClose
            render={
              <button
                type="button"
                className="-mt-1.5 -mr-2 flex size-11 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              />
            }
          >
            <X aria-hidden="true" className="size-5" />
            <span className="sr-only">Fermer</span>
          </SheetClose>
        </SheetHeader>

        {etape.nom === "envoyee" ? (
          <Succes total={etape.total} titreRef={titreSucces} />
        ) : lignes.length === 0 ? (
          <Vide surLeCatalogue={chemin === ADRESSE_CATALOGUE_FORD} />
        ) : (
          <>
            <ul ref={liste} className="flex-1 divide-y overflow-y-auto">
              {lignes.map((ligne, rang) => (
                <LigneCommande
                  key={getLigneFordId(ligne)}
                  ligne={ligne}
                  disabled={envoi}
                  onQuantite={(quantite) =>
                    modifierQuantite(getLigneFordId(ligne), quantite)
                  }
                  onRetirer={() => retirer(ligne, rang)}
                />
              ))}
            </ul>

            <div className="border-t bg-card px-5 py-4">
              <p className="flex items-baseline justify-between gap-4">
                <span className="text-base font-semibold">Total</span>
                <span className="text-xl font-bold tabular-nums">
                  {formaterPrix(total)}
                </span>
              </p>
              <p className="mt-1 text-sm text-pretty text-muted-foreground">
                Pas de paiement en ligne : la commande s&apos;ajoute à votre
                facture de fin de mois.
              </p>

              {etape.nom === "revue" ? (
                <Button
                  ref={boutonEnvoyer}
                  onClick={demanderConfirmation}
                  className="mt-4 h-11 w-full text-base"
                >
                  Envoyer la commande
                </Button>
              ) : (
                <div className="mt-4 rounded-lg border bg-muted/40 p-4">
                  <p className="font-medium text-pretty">
                    Envoyer cette commande de {formaterPrix(total)}&nbsp;?
                  </p>
                  {etape.nom === "confirmation" && etape.erreur && (
                    <ErreurCommande erreur={etape.erreur} chemin={chemin} />
                  )}
                  <div className="mt-3 flex gap-2">
                    <Button
                      variant="outline"
                      onClick={annulerConfirmation}
                      disabled={envoi}
                      className="h-11 flex-1"
                    >
                      Annuler
                    </Button>
                    <Button
                      ref={boutonConfirmer}
                      onClick={envoyer}
                      disabled={envoi}
                      focusableWhenDisabled
                      className="h-11 flex-1 gap-2 data-disabled:opacity-80"
                    >
                      {envoi && <Spinner className="size-4" />}
                      {envoi
                        ? "Envoi…"
                        : etape.nom === "confirmation" &&
                            etape.erreur &&
                            !etape.erreur.aConfirmer
                          ? "Réessayer"
                          : "Confirmer l'envoi"}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        <p role="status" className="sr-only">
          {annonce}
        </p>
      </SheetContent>
    </Sheet>
  );
}

type LigneCommandeProps = {
  ligne: CartFordLine;
  disabled: boolean;
  onQuantite: (quantite: number) => void;
  onRetirer: () => void;
};

function LigneCommande({
  ligne,
  disabled,
  onQuantite,
  onRetirer,
}: LigneCommandeProps) {
  const { produit, quantite, indisponible = false } = ligne;

  return (
    <li className="px-5 py-4">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-medium text-pretty">
            {produit.titre || produit.referenceCleacode}
          </p>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {produit.titre && <>Réf. {produit.referenceCleacode}, </>}
            {formaterPrix(produit.prix)} l&apos;unité
          </p>
        </div>
        {indisponible ? (
          <p className="shrink-0 rounded-md bg-destructive/10 px-2 py-0.5 text-sm font-medium text-destructive">
            Plus disponible
          </p>
        ) : (
          <p className="shrink-0 font-semibold tabular-nums">
            <span className="sr-only">Sous-total : </span>
            {formaterPrix(produit.prix * quantite)}
          </p>
        )}
      </div>
      <div className="mt-3 flex items-center justify-between gap-3">
        <ChampQuantite
          quantite={quantite}
          onQuantite={onQuantite}
          nom={produit.referenceCleacode}
          disabled={disabled || indisponible}
        />
        <Button
          variant="ghost"
          data-retirer=""
          onClick={onRetirer}
          disabled={disabled}
          aria-label={`Retirer ${produit.referenceCleacode}`}
          className="h-11 gap-1.5 px-3 text-muted-foreground hover:bg-destructive/10 hover:text-destructive lg:h-10"
        >
          <Trash2 aria-hidden="true" />
          Retirer
        </Button>
      </div>
    </li>
  );
}

function ErreurCommande({
  erreur,
  chemin,
}: {
  erreur: ErreurEnvoi;
  chemin: string;
}) {
  const { telephone, telephoneAffiche } = CONTACT_BOUTIQUE;
  return (
    <div
      role="alert"
      className="mt-3 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-pretty"
    >
      <p className="text-destructive">{erreur.texte}</p>
      {erreur.reconnexion && (
        <Link
          href={`/acces-pro/login?redirect=${encodeURIComponent(chemin)}`}
          className={cn(lienTexte, "mt-2 inline-block")}
        >
          Se reconnecter
        </Link>
      )}
      {!erreur.aConfirmer && (
        <p className="mt-2 text-muted-foreground">
          Si le problème continue, appelez-nous au{" "}
          <a href={`tel:${telephone}`} className={lienTelephone}>
            {telephoneAffiche}
          </a>
          .
        </p>
      )}
    </div>
  );
}

function Succes({
  total,
  titreRef,
}: {
  total: number;
  titreRef: RefObject<HTMLHeadingElement | null>;
}) {
  const { telephone, telephoneAffiche } = CONTACT_BOUTIQUE;
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-success/10 text-success">
        <CircleCheck aria-hidden="true" className="size-8" />
      </span>
      <h3
        ref={titreRef}
        tabIndex={-1}
        className="mt-5 text-xl font-semibold outline-none"
      >
        Commande envoyée
      </h3>
      <p className="mt-2 max-w-xs text-pretty text-muted-foreground">
        Nous avons bien reçu votre commande de{" "}
        <strong className="font-semibold text-foreground tabular-nums">
          {formaterPrix(total)}
        </strong>
        . Elle s&apos;ajoutera à votre facture de fin de mois.
      </p>
      <p className="mt-4 text-sm text-muted-foreground">
        Une question&nbsp;? Appelez-nous au{" "}
        <a href={`tel:${telephone}`} className={lienTelephone}>
          {telephoneAffiche}
        </a>
      </p>
      <SheetClose render={<Button className="mt-8 h-11 px-8" />}>
        Fermer
      </SheetClose>
    </div>
  );
}

// Sur la fiche d'une clé, le bouton ramène au catalogue ; sur le catalogue,
// il ferme simplement le panneau
function Vide({ surLeCatalogue }: { surLeCatalogue: boolean }) {
  const { changer } = useOuvertureCommande();
  const bouton = cn(
    buttonVariants({ variant: "outline", size: "lg" }),
    "mt-6 h-11 px-5",
  );

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
      <ShoppingCart
        aria-hidden="true"
        className="size-10 text-muted-foreground/50"
      />
      <p className="mt-4 max-w-xs text-pretty text-muted-foreground">
        Ajoutez des clés depuis le catalogue : elles s&apos;afficheront ici
        avant l&apos;envoi.
      </p>
      {surLeCatalogue ? (
        <SheetClose render={<button type="button" className={bouton} />}>
          Continuer dans le catalogue
        </SheetClose>
      ) : (
        <Link
          href={lireRetourCatalogueFord()}
          onClick={() => changer(false)}
          className={bouton}
        >
          Aller au catalogue
        </Link>
      )}
    </div>
  );
}
