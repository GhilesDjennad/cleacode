"use client";

import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type FormEvent,
} from "react";
import {
  CheckCircle2,
  CircleAlert,
  Focus,
  Send,
  ShieldCheck,
  Sun,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { LienBouton } from "@/components/commun/LienBouton";
import { MessageErreur } from "@/components/commun/MessageErreur";
import {
  MESSAGE_SANS_JETON,
  useJetonAntiRobot,
} from "@/components/commun/useJetonAntiRobot";
import { ChampPhoto } from "@/components/devis/ChampPhoto";
import { useDejaTape } from "@/hooks/useDejaTape";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { verifierTelephone } from "@/lib/commandes/coordonnees";
import {
  creerDemandeDevis,
  uploaderPhotoDevis,
  verifierHumain,
} from "@/lib/devis/actions";
import { cn } from "@/lib/utils";

type Valeurs = {
  photoFace?: File;
  photoCote?: File;
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
};

type Champ = keyof Valeurs;
type Erreurs = Partial<Record<Champ, string>>;

const VALEURS_VIDES: Valeurs = {
  prenom: "",
  nom: "",
  email: "",
  telephone: "",
};

// Ordre d'affichage : à l'envoi, le premier champ en erreur reçoit le focus.
const ORDRE: Champ[] = [
  "photoFace",
  "photoCote",
  "prenom",
  "nom",
  "email",
  "telephone",
];

const ID_CHAMP: Record<Champ, string> = {
  photoFace: "photo-face",
  photoCote: "photo-cote",
  prenom: "prenom",
  nom: "nom",
  email: "email",
  telephone: "telephone",
};

const EMAIL_VALIDE = /^\S+@\S+\.\S+$/;

// Chaque message dit quoi faire, pas seulement ce qui ne va pas.
function verifierChamp(champ: Champ, v: Valeurs): string | undefined {
  switch (champ) {
    case "photoFace":
      return v.photoFace ? undefined : "Ajoutez la photo de face de votre clé.";
    case "photoCote":
      return v.photoCote ? undefined : "Ajoutez la photo de côté de votre clé.";
    case "prenom":
      return v.prenom.trim() ? undefined : "Indiquez votre prénom.";
    case "nom":
      return v.nom.trim() ? undefined : "Indiquez votre nom.";
    case "email":
      if (!v.email.trim()) return "Indiquez votre adresse email.";
      return EMAIL_VALIDE.test(v.email.trim())
        ? undefined
        : "Vérifiez l'adresse email : elle doit ressembler à nom@exemple.fr.";
    case "telephone":
      return verifierTelephone(v.telephone);
  }
}

// L'envoi enchaîne quatre appels : le bouton dit où il en est.
type Phase = "verification" | "photos" | "demande";

const LIBELLE_PHASE: Record<Phase, string> = {
  verification: "Vérification…",
  photos: "Envoi des photos…",
  demande: "Enregistrement…",
};

const pression =
  "motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.97]";

// Sur mobile, une bande blanche d'un bord à l'autre : toute la largeur pour les
// photos et pour le widget anti-robot (300 px). Dès sm, une carte.
const carte =
  "-mx-4 border-y bg-card px-4 py-6 shadow-sm sm:mx-0 sm:rounded-2xl sm:border sm:p-8";

export function FormulaireDevis() {
  const dejaTape = useDejaTape();
  const [valeurs, setValeurs] = useState<Valeurs>(() => ({
    ...VALEURS_VIDES,
    prenom: dejaTape(ID_CHAMP.prenom),
    nom: dejaTape(ID_CHAMP.nom),
    email: dejaTape(ID_CHAMP.email),
    telephone: dejaTape(ID_CHAMP.telephone),
  }));
  const [erreurs, setErreurs] = useState<Erreurs>({});
  const [erreurEnvoi, setErreurEnvoi] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase | null>(null);
  const [envoye, setEnvoye] = useState(false);
  const [siteWeb, setSiteWeb] = useState(""); // champ piège (honeypot)
  const antiRobot = useJetonAntiRobot();
  const titreSucces = useRef<HTMLHeadingElement>(null);

  // Une fois la demande envoyée, le formulaire disparaît : on place le focus sur
  // le titre de confirmation pour que les lecteurs d'écran l'annoncent.
  useEffect(() => {
    if (envoye) titreSucces.current?.focus();
  }, [envoye]);

  // Les erreurs apparaissent à l'envoi, jamais pendant la saisie. Ensuite,
  // une erreur affichée suit ce qu'on tape et disparaît dès que c'est bon.
  // Mises à jour fonctionnelles : les deux photos peuvent arriver en même temps.
  function modifier<C extends Champ>(champ: C, valeur: Valeurs[C]) {
    const avec = (v: Valeurs): Valeurs => ({ ...v, [champ]: valeur });
    setValeurs(avec);
    // Chaque champ se vérifie seul : la nouvelle valeur suffit.
    setErreurs((e) =>
      e[champ]
        ? { ...e, [champ]: verifierChamp(champ, avec(VALEURS_VIDES)) }
        : e,
    );
  }

  function signalerPhoto(champ: "photoFace" | "photoCote") {
    return (message: string | undefined) =>
      setErreurs((e) => ({ ...e, [champ]: message }));
  }

  async function handleEnvoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreurEnvoi(null);

    // Champ piège rempli = robot : on fait semblant de réussir, sans rien envoyer au serveur.
    if (siteWeb) {
      setEnvoye(true);
      return;
    }

    const trouvees: Erreurs = {};
    for (const champ of ORDRE) trouvees[champ] = verifierChamp(champ, valeurs);
    setErreurs(trouvees);
    const premier = ORDRE.find((champ) => trouvees[champ]);
    if (premier) {
      document.getElementById(ID_CHAMP[premier])?.focus();
      return;
    }

    const { photoFace, photoCote } = valeurs;
    if (!photoFace || !photoCote) return; // déjà signalé ci-dessus

    try {
      setPhase("verification");
      // Un clic qui précède la fin de la vérification attend le jeton
      const jeton =
        antiRobot.jetonDisponible() ?? (await antiRobot.attendreJeton());
      if (!jeton) {
        setErreurEnvoi(MESSAGE_SANS_JETON);
        return;
      }
      const verification = await verifierHumain(jeton);
      // Un jeton ne sert qu'une fois : on en demande un nouveau dans tous les cas.
      antiRobot.renouveler();
      if (!verification.success) {
        setErreurEnvoi(
          verification.message ?? "La vérification anti-robot a échoué.",
        );
        return;
      }

      setPhase("photos");
      const face = await uploaderPhotoDevis(photoFace);
      if (!face.success || !face.chemin) {
        setErreurEnvoi(
          face.message ?? "La photo de face n'a pas pu être envoyée.",
        );
        return;
      }
      const cote = await uploaderPhotoDevis(photoCote);
      if (!cote.success || !cote.chemin) {
        setErreurEnvoi(
          cote.message ?? "La photo de côté n'a pas pu être envoyée.",
        );
        return;
      }

      setPhase("demande");
      const resultat = await creerDemandeDevis({
        nom: valeurs.nom.trim(),
        prenom: valeurs.prenom.trim(),
        email: valeurs.email.trim(),
        telephone: valeurs.telephone.trim(),
        photoFacePath: face.chemin,
        photoCotePath: cote.chemin,
        siteWeb,
      });
      if (!resultat.success) {
        setErreurEnvoi(
          resultat.message ?? "Une erreur est survenue, réessayez plus tard.",
        );
        return;
      }

      setEnvoye(true);
    } catch (err) {
      // Réseau coupé, requête refusée par la plateforme (413), erreur serveur :
      // sans ce catch, le visiteur ne voyait rien.
      console.error("Erreur envoi demande de devis:", err);
      setErreurEnvoi(
        "L'envoi a échoué. Vérifiez votre connexion, puis réessayez.",
      );
    } finally {
      setPhase(null);
    }
  }

  if (envoye) {
    return (
      <div className={carte}>
        <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <CheckCircle2 aria-hidden="true" className="size-6" />
        </span>
        <h2
          ref={titreSucces}
          tabIndex={-1}
          className="mt-5 text-2xl font-bold tracking-tight outline-none"
        >
          Demande envoyée
        </h2>
        <p className="mt-3 text-pretty text-muted-foreground">
          Nous examinons vos photos, puis nous vous envoyons le devis à cette
          adresse&nbsp;:
        </p>
        {/* Sur sa propre ligne : on repère plus facilement une faute de frappe. */}
        <p className="mt-1 font-medium wrap-anywhere">{valeurs.email.trim()}</p>
        <p className="mt-4 text-sm text-pretty text-muted-foreground">
          Pensez à surveiller vos courriers indésirables. Une erreur dans
          l&apos;adresse&nbsp;? Appelez-nous au&nbsp;
          <a
            href={`tel:${CONTACT_BOUTIQUE.telephone}`}
            className="rounded-sm font-medium whitespace-nowrap text-primary tabular-nums underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {CONTACT_BOUTIQUE.telephoneAffiche}
          </a>
          .
        </p>
        <LienBouton
          href="/"
          variant="outline"
          className="mt-6 h-11 px-5 text-base"
        >
          Retour à l&apos;accueil
        </LienBouton>
      </div>
    );
  }

  return (
    // Un vrai <form> : la touche Entrée envoie, le navigateur propose l'autoremplissage.
    <form
      onSubmit={handleEnvoyer}
      noValidate
      className={cn(carte, "flex flex-col gap-8")}
    >
      <p className="text-sm text-muted-foreground">
        Tous les champs sont obligatoires.
      </p>

      {/* Les photos d'abord : c'est le cœur de la demande. */}
      <div
        role="group"
        aria-labelledby="photos-titre"
        className="flex flex-col gap-5"
      >
        <div>
          <h2 id="photos-titre" className="text-lg font-semibold">
            Les photos de votre clé
          </h2>
          <ul
            id="photos-conseils"
            role="list"
            className="mt-3 flex flex-col gap-2 text-sm text-muted-foreground sm:flex-row sm:flex-wrap sm:gap-x-6"
          >
            <li className="flex items-center gap-2">
              <Sun
                aria-hidden="true"
                className="size-4 shrink-0 text-primary"
              />
              Sur un fond uni, bien éclairé.
            </li>
            <li className="flex items-center gap-2">
              <Focus
                aria-hidden="true"
                className="size-4 shrink-0 text-primary"
              />
              Nette, sans flou.
            </li>
          </ul>
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          <ChampPhoto
            id={ID_CHAMP.photoFace}
            vue="face"
            titre="Photo de face"
            consigne="Toute la clé, posée à plat."
            idConseils="photos-conseils"
            fichier={valeurs.photoFace}
            erreur={erreurs.photoFace}
            onChange={(fichier) => modifier("photoFace", fichier)}
            onErreur={signalerPhoto("photoFace")}
          />
          <ChampPhoto
            id={ID_CHAMP.photoCote}
            vue="cote"
            titre="Photo de côté"
            consigne="La clé vue de profil."
            idConseils="photos-conseils"
            fichier={valeurs.photoCote}
            erreur={erreurs.photoCote}
            onChange={(fichier) => modifier("photoCote", fichier)}
            onErreur={signalerPhoto("photoCote")}
          />
        </div>
      </div>

      <div
        role="group"
        aria-labelledby="coordonnees-titre"
        className="flex flex-col gap-5 border-t pt-8"
      >
        <h2 id="coordonnees-titre" className="text-lg font-semibold">
          Vos coordonnées
        </h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <ChampTexte
            id={ID_CHAMP.prenom}
            libelle="Prénom"
            autoComplete="given-name"
            value={valeurs.prenom}
            erreur={erreurs.prenom}
            onChange={(e) => modifier("prenom", e.target.value)}
          />
          <ChampTexte
            id={ID_CHAMP.nom}
            libelle="Nom"
            autoComplete="family-name"
            value={valeurs.nom}
            erreur={erreurs.nom}
            onChange={(e) => modifier("nom", e.target.value)}
          />
          <ChampTexte
            id={ID_CHAMP.email}
            libelle="Email"
            type="email"
            autoComplete="email"
            spellCheck={false}
            aide="Le devis vous sera envoyé à cette adresse."
            value={valeurs.email}
            erreur={erreurs.email}
            onChange={(e) => modifier("email", e.target.value)}
          />
          <ChampTexte
            id={ID_CHAMP.telephone}
            libelle="Téléphone"
            type="tel"
            autoComplete="tel"
            aide="Pour vous joindre en cas de question sur votre clé."
            value={valeurs.telephone}
            erreur={erreurs.telephone}
            onChange={(e) => modifier("telephone", e.target.value)}
          />
        </div>
      </div>

      {/* Champ piège anti-robots : invisible et inaccessible pour les humains */}
      <div
        aria-hidden="true"
        className="absolute -left-[9999px] h-0 w-0 overflow-hidden"
      >
        <label htmlFor="site-web">Site web</label>
        <input
          id="site-web"
          name="site_web"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={siteWeb}
          onChange={(e) => setSiteWeb(e.target.value)}
        />
      </div>

      <div className="flex flex-col gap-6 border-t pt-8">
        {/* Hauteur du widget anti-robot réservée : rien ne bouge quand il apparaît. */}
        <div className="min-h-[65px]">{antiRobot.widget}</div>

        <MessageErreur message={erreurEnvoi} />

        <div className="flex flex-col items-start gap-3">
          <Button
            type="submit"
            size="lg"
            disabled={phase !== null}
            className={cn(
              "h-12 w-full cursor-pointer gap-2 px-6 text-base sm:w-auto",
              pression,
            )}
          >
            {phase ? (
              <Spinner className="size-4" />
            ) : (
              <Send aria-hidden="true" className="size-4" />
            )}
            {phase ? LIBELLE_PHASE[phase] : "Envoyer ma demande"}
          </Button>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <ShieldCheck
              aria-hidden="true"
              className="size-4 shrink-0 text-primary"
            />
            Devis gratuit et sans engagement.
          </p>
        </div>
        <p aria-live="polite" className="sr-only">
          {phase ? LIBELLE_PHASE[phase] : ""}
        </p>
      </div>
    </form>
  );
}

type ChampTexteProps = ComponentProps<typeof Input> & {
  id: string;
  libelle: string;
  aide?: string;
  erreur?: string;
};

// Libellé au-dessus, message d'erreur puis aide en dessous, tous reliés au
// champ (aria-describedby) : un lecteur d'écran les lit avec lui.
function ChampTexte({
  id,
  libelle,
  aide,
  erreur,
  className,
  ...props
}: ChampTexteProps) {
  const idErreur = `${id}-erreur`;
  const idAide = `${id}-aide`;
  const description =
    [erreur && idErreur, aide && idAide].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{libelle}</Label>
      <Input
        id={id}
        aria-invalid={erreur ? true : undefined}
        aria-describedby={description}
        className={cn("h-11", className)}
        {...props}
      />
      {erreur && (
        <p id={idErreur} className="flex gap-1.5 text-sm text-destructive">
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {erreur}
        </p>
      )}
      {aide && (
        <p id={idAide} className="text-xs text-pretty text-muted-foreground">
          {aide}
        </p>
      )}
    </div>
  );
}
