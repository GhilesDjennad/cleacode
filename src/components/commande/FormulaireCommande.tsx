"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { CircleAlert, CreditCard, Mail, ShieldCheck } from "lucide-react";
import { ChampAdresse } from "@/components/commande/ChampAdresse";
import { RecapitulatifCommande } from "@/components/commande/RecapitulatifCommande";
import { MessageErreur } from "@/components/commun/MessageErreur";
import { useJetonAntiRobot } from "@/components/commun/useJetonAntiRobot";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { creerSessionPaiement } from "@/lib/catalogue/actions";
import { useCart } from "@/lib/catalogue/CartContext";
import { formaterPrix } from "@/lib/catalogue/formaterPrix";
import {
  CHAMPS,
  enregistrerBrouillon,
  estInternational,
  lireBrouillon,
  mettreEnForme,
  verifierChamp,
  verifierCoordonnees,
  type ChampCoordonnees,
  type Coordonnees,
  type ErreurChamp,
} from "@/lib/commandes/coordonnees";
import { verifierHumain } from "@/lib/devis/actions";
import { estRedirection } from "@/lib/redirectionAction";
import { cn } from "@/lib/utils";

const classesChamp =
  "h-11 w-full rounded-lg border border-input bg-background px-3 text-base transition-[border-color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20";

// Quand un élément reçoit le focus, il reste sous l'en-tête collant
const sousEnTete = "scroll-mt-[calc(var(--hauteur-collant,7rem)+1.5rem)]";

// Sur le bleu, l'anneau de focus bleu du site disparaîtrait : anneau blanc,
// séparé du bouton par un liseré de la couleur du fond.
const focusSurBleu =
  "focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-primary";

// Même retour au survol et à l'appui que les autres boutons du site.
const pression =
  "motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.97]";

// Espaces insécables : le numéro ne se coupe pas en fin de ligne
const TELEPHONE = CONTACT_BOUTIQUE.telephoneAffiche.replaceAll(" ", " ");
const MESSAGE_ANTI_ROBOT =
  "La vérification anti-robot n'a pas abouti. Rechargez la page, puis réessayez.";
const MESSAGE_PAIEMENT = `La page de paiement n'a pas pu s'ouvrir. Réessayez dans un instant ; si le problème continue, appelez-nous au ${TELEPHONE}.`;

const LIBELLES: Record<ChampCoordonnees, string> = {
  prenom: "Prénom",
  nom: "Nom",
  email: "Adresse e-mail",
  telephone: "Téléphone",
  rue: "Adresse",
  codePostal: "Code postal",
  ville: "Ville",
};

// Pourquoi on demande ces informations : sans explication, une partie des
// clients hésite, ou invente un numéro.
const AIDES: Partial<Record<ChampCoordonnees, string>> = {
  email:
    "Pour vous envoyer la confirmation, puis un message quand votre commande est prête.",
  telephone:
    "Uniquement pour vous joindre en cas de question sur votre commande. Numéro étranger : ajoutez l'indicatif (+32…).",
  rue: "Numéro et rue. Choisissez une suggestion : le code postal et la ville se remplissent seuls.",
};

// « saisie » : formulaire libre ; « envoi » : vérifications et création de la
// commande ; « redirection » : Stripe s'ouvre, la page va partir.
type Etape = "saisie" | "envoi" | "redirection";

export function FormulaireCommande() {
  const { lignes, total, actualiserPrix } = useCart();
  const antiRobot = useJetonAntiRobot();

  // Ce composant n'est monté qu'après l'hydratation : le brouillon de
  // l'onglet peut être lu dès le premier affichage.
  const [coordonnees, setCoordonnees] = useState<Coordonnees>(lireBrouillon);
  const [erreurs, setErreurs] = useState<ErreurChamp[]>([]);
  // Après un premier essai, chaque champ est revérifié quand on le quitte
  const [essaye, setEssaye] = useState(false);
  const [etape, setEtape] = useState<Etape>("saisie");
  const [erreurEnvoi, setErreurEnvoi] = useState<string | null>(null);
  const [champPiege, setChampPiege] = useState("");

  const resumeRef = useRef<HTMLDivElement>(null);
  const encadreRef = useRef<HTMLDivElement>(null);
  // Après un essai refusé : le résumé, l'encadré d'erreur, ou le champ à corriger
  const cibleFocus = useRef<string | null>(null);

  useEffect(() => {
    enregistrerBrouillon(coordonnees);
  }, [coordonnees]);

  useEffect(() => {
    const cible = cibleFocus.current;
    if (!cible) return;
    cibleFocus.current = null;
    if (cible === "resume") resumeRef.current?.focus();
    else if (cible === "envoi") encadreRef.current?.focus();
    else document.getElementById(cible)?.focus();
  }, [erreurs, erreurEnvoi]);

  // Retour arrière depuis Stripe : Safari et Firefox restaurent parfois la
  // page telle qu'on l'a quittée, bouton en attente compris.
  useEffect(() => {
    function auRetour(evenement: PageTransitionEvent) {
      if (evenement.persisted) setEtape("saisie");
    }
    window.addEventListener("pageshow", auRetour);
    return () => window.removeEventListener("pageshow", auRetour);
  }, []);

  const occupe = etape !== "saisie";

  function messageDe(champ: ChampCoordonnees) {
    return erreurs.find((erreur) => erreur.id === champ)?.message;
  }

  // Le message d'un champ disparaît dès qu'on le corrige
  function modifier(valeurs: Partial<Coordonnees>) {
    setCoordonnees((actuelles) => ({ ...actuelles, ...valeurs }));
    setErreurs((actuelles) =>
      actuelles.filter((erreur) => !(erreur.id in valeurs)),
    );
  }

  function reverifier(champ: ChampCoordonnees) {
    if (!essaye) return;
    const message = verifierChamp(champ, coordonnees);
    setErreurs((actuelles) => {
      const autres = actuelles.filter((erreur) => erreur.id !== champ);
      const toutes = message ? [...autres, { id: champ, message }] : autres;
      return CHAMPS.flatMap((id) =>
        toutes.filter((erreur) => erreur.id === id),
      );
    });
  }

  function echouer(message: string) {
    cibleFocus.current = "envoi";
    setErreurEnvoi(message);
    setEtape("saisie");
  }

  async function envoyer(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    if (occupe) return;
    setEssaye(true);
    setErreurEnvoi(null);

    const trouvees = verifierCoordonnees(coordonnees);
    if (trouvees.length > 0) {
      cibleFocus.current =
        trouvees.length > 1 ? "resume" : (trouvees[0]?.id ?? null);
      setErreurs(trouvees);
      return;
    }
    setErreurs([]);
    setEtape("envoi");

    try {
      // Un clic qui précède la fin de la vérification attend le jeton
      const jeton =
        antiRobot.jetonDisponible() ?? (await antiRobot.attendreJeton());
      if (!jeton) {
        echouer(MESSAGE_ANTI_ROBOT);
        return;
      }
      const humain = await verifierHumain(jeton);
      antiRobot.renouveler();
      if (!humain.success) {
        echouer(humain.message ?? MESSAGE_ANTI_ROBOT);
        return;
      }

      const resultat = await creerSessionPaiement(
        lignes.map((ligne) => ({
          reference: ligne.produit.reference,
          quantite: ligne.quantite,
          justificatifs: ligne.justificatifs,
        })),
        mettreEnForme(coordonnees),
        total,
        champPiege,
      );
      // Le total affiché n'était plus le bon : le récapitulatif se met à jour
      if (resultat.prix) actualiserPrix(lignes, resultat.prix);
      // L'action a répondu au lieu de rediriger : la commande est refusée
      echouer(resultat.message || MESSAGE_PAIEMENT);
    } catch (erreur) {
      if (estRedirection(erreur)) {
        setEtape("redirection");
        return;
      }
      echouer(MESSAGE_PAIEMENT);
    }
  }

  // Ce que chaque champ texte partage : valeur, message, description (le
  // message d'erreur prend la place de l'aide)
  function proprietes(champ: ChampCoordonnees) {
    const message = messageDe(champ);
    const decritPar = message
      ? `${champ}-erreur`
      : AIDES[champ] && `${champ}-aide`;
    return {
      id: champ,
      name: champ,
      value: coordonnees[champ],
      onChange: (evenement: { target: { value: string } }) =>
        modifier({ [champ]: evenement.target.value }),
      onBlur: () => reverifier(champ),
      "aria-invalid": message ? true : undefined,
      "aria-describedby": decritPar,
      className: cn(classesChamp, sousEnTete),
    };
  }

  // minmax(0, …) : une colonne ne s'élargit pas au-delà de l'écran pour un
  // contenu large (le widget anti-robot mesure 300 px)
  return (
    <form
      noValidate
      onSubmit={envoyer}
      className="mt-8 grid grid-cols-[minmax(0,1fr)] items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] lg:gap-10"
    >
      <div className="-mx-4 border-y bg-card px-4 py-8 shadow-sm sm:mx-0 sm:rounded-2xl sm:border sm:p-8">
        {erreurs.length > 1 && (
          <div
            ref={resumeRef}
            tabIndex={-1}
            className={cn(
              "mb-8 rounded-xl border border-destructive/40 bg-destructive/5 p-4 outline-none focus-visible:ring-3 focus-visible:ring-destructive/30",
              sousEnTete,
            )}
          >
            <p className="flex items-center gap-2 font-semibold text-destructive">
              <CircleAlert aria-hidden="true" className="size-5 shrink-0" />
              {erreurs.length} informations à vérifier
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

        <p className="text-sm text-muted-foreground">
          Tous les champs sont obligatoires.
        </p>

        <fieldset className="mt-6 min-w-0">
          <legend className="mb-5">
            <h2 className="text-lg font-semibold">Vos coordonnées</h2>
          </legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <Champ champ="prenom" message={messageDe("prenom")}>
              <input {...proprietes("prenom")} autoComplete="given-name" />
            </Champ>
            <Champ champ="nom" message={messageDe("nom")}>
              <input {...proprietes("nom")} autoComplete="family-name" />
            </Champ>
            <Champ
              champ="email"
              message={messageDe("email")}
              className="sm:col-span-2"
            >
              <input
                {...proprietes("email")}
                type="email"
                inputMode="email"
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
              />
            </Champ>
            <Champ
              champ="telephone"
              message={messageDe("telephone")}
              className="sm:col-span-2"
            >
              <input
                {...proprietes("telephone")}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                className={cn(proprietes("telephone").className, "sm:max-w-xs")}
              />
            </Champ>
          </div>
        </fieldset>

        <fieldset className="mt-10 min-w-0">
          <legend className="mb-5">
            <h2 className="text-lg font-semibold">Votre adresse</h2>
          </legend>
          <div className="grid gap-5">
            <Champ champ="rue" message={messageDe("rue")}>
              <ChampAdresse
                id="rue"
                valeur={coordonnees.rue}
                invalide={Boolean(messageDe("rue"))}
                decritPar={proprietes("rue")["aria-describedby"]}
                className={cn(classesChamp, sousEnTete)}
                onSaisie={(rue) => modifier({ rue })}
                onChoix={(adresse) => modifier(adresse)}
                onQuitter={() => reverifier("rue")}
              />
            </Champ>
            {/* Code postal étroit : sa largeur annonce sa longueur */}
            <div className="grid grid-cols-[minmax(0,8rem)_minmax(0,1fr)] gap-4">
              <Champ champ="codePostal" message={messageDe("codePostal")}>
                <input
                  {...proprietes("codePostal")}
                  // Un code étranger peut contenir des lettres (« SW1A 1AA »)
                  inputMode={
                    estInternational(coordonnees.telephone) ? "text" : "numeric"
                  }
                  autoComplete="postal-code"
                />
              </Champ>
              <Champ champ="ville" message={messageDe("ville")}>
                <input {...proprietes("ville")} autoComplete="address-level2" />
              </Champ>
            </div>
          </div>
        </fieldset>

        {/* Champ piège : invisible pour un humain, rempli par les robots */}
        <div
          aria-hidden="true"
          className="absolute -left-[9999px] h-0 w-0 overflow-hidden"
        >
          <label htmlFor="siteWeb">Ne pas remplir</label>
          <input
            id="siteWeb"
            name="siteWeb"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={champPiege}
            onChange={(evenement) => setChampPiege(evenement.target.value)}
          />
        </div>
      </div>

      <RecapitulatifCommande>
        <p className="mt-5 flex gap-2.5 text-sm text-pretty text-primary-foreground/80">
          <Mail aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          Après le paiement, nous préparons votre commande et vous écrivons dès
          qu&apos;elle est prête.
        </p>

        {/* Refus du serveur, vérification impossible : le focus y est placé.
            Fond blanc : l'encadré d'erreur du site reste lisible sur le bleu. */}
        <div
          ref={encadreRef}
          tabIndex={-1}
          className={cn(
            "mt-6 rounded-md bg-card outline-none empty:hidden focus-visible:ring-3 focus-visible:ring-primary-foreground/60",
            sousEnTete,
          )}
        >
          {erreurEnvoi && <MessageErreur message={erreurEnvoi} />}
        </div>

        <div className="mt-6 empty:hidden">{antiRobot.widget}</div>

        <Button
          type="submit"
          variant="secondary"
          size="lg"
          aria-disabled={occupe || undefined}
          className={cn(
            "mt-4 h-12 w-full cursor-pointer gap-2 px-5 text-base font-semibold aria-disabled:cursor-progress",
            focusSurBleu,
            !occupe && pression,
          )}
        >
          {occupe ? (
            <>
              <Spinner className="size-5" />
              Ouverture du paiement…
            </>
          ) : (
            <>
              <CreditCard aria-hidden="true" className="size-5" />
              Payer {formaterPrix(total)} par carte
            </>
          )}
        </Button>
        <p className="mt-3 flex gap-2 text-sm text-pretty text-primary-foreground/80">
          <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          Paiement sécurisé par Stripe&nbsp;: Cleacode ne voit jamais votre
          numéro de carte.
        </p>
      </RecapitulatifCommande>
    </form>
  );
}

// Un champ : libellé, contrôle (children), puis le message d'erreur ou, à
// défaut, l'aide
function Champ({
  champ,
  message,
  className,
  children,
}: {
  champ: ChampCoordonnees;
  message?: string;
  className?: string;
  children: ReactNode;
}) {
  const aide = AIDES[champ];
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <label htmlFor={champ} className="text-sm font-medium">
        {LIBELLES[champ]}
      </label>
      {children}
      {message && (
        <p
          id={`${champ}-erreur`}
          className="flex gap-1.5 text-sm text-destructive"
        >
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {message}
        </p>
      )}
      {aide && !message && (
        <p
          id={`${champ}-aide`}
          className="text-sm text-pretty text-muted-foreground"
        >
          {aide}
        </p>
      )}
    </div>
  );
}
