"use client";

import {
  useState,
  useEffect,
  useRef,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { useCaptcha } from "@/components/commun/useCaptcha";

import {
  Sun,
  Camera,
  Focus,
  CheckCircle2,
  X,
  ShieldCheck,
  ImagePlus,
  Send,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { MessageErreur } from "@/components/commun/MessageErreur";
import {
  uploaderPhotoDevis,
  creerDemandeDevis,
  verifierHumain,
} from "@/lib/devis/actions";
import { LienBouton } from "@/components/commun/LienBouton";
import { preparerFichier } from "@/lib/fichiers/preparerFichier";

const etapesPhoto = [
  { icon: Sun, titre: "Fond uni, bonne lumière" },
  { icon: Camera, titre: "Une photo de face, une de côté" },
  { icon: Focus, titre: "Image nette, pas de flou" },
];

type ChampPhotoProps = {
  id: string;
  label: string;
  fichier: File | undefined;
  onChange: (fichier: File | undefined) => void;
  onErreur: (message: string | null) => void;
};

function ChampPhoto({
  id,
  label,
  fichier,
  onChange,
  onErreur,
}: ChampPhotoProps) {
  const [apercu, setApercu] = useState<string | null>(null);
  const [preparation, setPreparation] = useState(false);

  useEffect(() => {
    if (!fichier) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setApercu(null);
      return;
    }
    const url = URL.createObjectURL(fichier);
    setApercu(url);
    return () => URL.revokeObjectURL(url);
  }, [fichier]);

  async function handleChoix(e: ChangeEvent<HTMLInputElement>) {
    const champ = e.target;
    const brut = champ.files?.[0];
    // On vide le champ : sinon, rechoisir le même fichier ne redéclenche pas l'événement.
    champ.value = "";
    if (!brut) return;

    onErreur(null);
    setPreparation(true);
    try {
      const resultat = await preparerFichier(brut);
      if (!resultat.ok) {
        onErreur(resultat.message);
        return;
      }
      onChange(resultat.fichier);
    } finally {
      setPreparation(false);
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {fichier && apercu ? (
        <div className="flex items-center gap-3 rounded-lg border border-primary/15 bg-primary/5 p-2">
          {/* eslint-disable-next-line @next/next/no-img-element -- aperçu local via URL.createObjectURL, non compatible avec l'optimisation next/image */}
          <img
            src={apercu}
            alt={label}
            className="size-16 shrink-0 rounded-md object-cover"
          />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p className="truncate text-sm font-medium">{fichier.name}</p>
            <p className="text-xs text-muted-foreground">
              {(fichier.size / 1024 / 1024).toFixed(1)} Mo
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Retirer le fichier"
            className="shrink-0 cursor-pointer"
            onClick={() => onChange(undefined)}
          >
            <X className="size-4" />
          </Button>
        </div>
      ) : (
        <label
          htmlFor={id}
          className="group flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-input bg-primary/5 px-4 py-6 text-center transition-colors hover:border-primary hover:bg-primary/10 has-focus-visible:border-ring has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
        >
          <div className="flex size-10 items-center justify-center rounded-full bg-primary/10 transition-colors group-hover:bg-primary/15">
            {preparation ? (
              <Spinner className="size-5 text-primary" />
            ) : (
              <ImagePlus className="size-5 text-primary" />
            )}
          </div>
          <p className="text-sm font-medium">
            {preparation ? "Préparation de la photo…" : "Ajouter une photo"}
          </p>
          <p className="text-xs text-muted-foreground">JPEG ou PNG</p>
          <input
            id={id}
            type="file"
            accept=".jpg,.jpeg,.png"
            className="sr-only"
            disabled={preparation}
            onChange={handleChoix}
          />
        </label>
      )}
    </div>
  );
}

export function FormulaireDevis() {
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [email, setEmail] = useState("");
  const [telephone, setTelephone] = useState("");
  const [photoFace, setPhotoFace] = useState<File | undefined>();
  const [photoCote, setPhotoCote] = useState<File | undefined>();
  const [envoiEnCours, setEnvoiEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoye, setEnvoye] = useState(false);
  const { jeton, widget, reinitialiser } = useCaptcha();
  const [siteWeb, setSiteWeb] = useState(""); // champ piège (honeypot)
  const titreSucces = useRef<HTMLHeadingElement>(null);

  // Une fois la demande envoyée, le formulaire disparaît : on place le focus sur
  // le titre de confirmation pour que les lecteurs d'écran l'annoncent.
  useEffect(() => {
    if (envoye) titreSucces.current?.focus();
  }, [envoye]);

  async function handleEnvoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreur(null);

    // Champ piège rempli = robot : on fait semblant de réussir, sans rien envoyer au serveur.
    if (siteWeb) {
      setEnvoye(true);
      return;
    }

    if (
      !nom.trim() ||
      !prenom.trim() ||
      !email.trim() ||
      !telephone.trim() ||
      !photoFace ||
      !photoCote
    ) {
      setErreur("Merci de remplir tous les champs et d'ajouter les 2 photos.");
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setErreur("Merci d'indiquer une adresse email valide.");
      return;
    }

    if (!jeton) {
      setErreur("Vérification anti-robot en cours, réessayez dans un instant.");
      return;
    }

    setEnvoiEnCours(true);
    try {
      const verification = await verifierHumain(jeton);
      // Un jeton ne sert qu'une fois : on en demande un nouveau dans tous les cas.
      reinitialiser();

      if (!verification.success) {
        setErreur(
          verification.message ?? "La vérification anti-robot a échoué.",
        );
        return;
      }

      const resultatFace = await uploaderPhotoDevis(photoFace);
      if (!resultatFace.success) {
        setErreur(
          resultatFace.message ?? "Erreur lors de l'envoi de la photo de face.",
        );
        return;
      }

      const resultatCote = await uploaderPhotoDevis(photoCote);
      if (!resultatCote.success) {
        setErreur(
          resultatCote.message ?? "Erreur lors de l'envoi de la photo de côté.",
        );
        return;
      }

      const resultat = await creerDemandeDevis({
        nom,
        prenom,
        email,
        telephone,
        photoFacePath: resultatFace.chemin!,
        photoCotePath: resultatCote.chemin!,
        siteWeb,
      });

      if (!resultat.success) {
        setErreur(
          resultat.message ?? "Une erreur est survenue, réessayez plus tard.",
        );
        return;
      }

      setEnvoye(true);
    } catch (err) {
      // Réseau coupé, requête refusée par la plateforme (413), erreur serveur :
      // sans ce catch, le visiteur ne voyait rien.
      console.error("Erreur envoi demande de devis:", err);
      setErreur("L'envoi a échoué. Vérifiez votre connexion, puis réessayez.");
    } finally {
      setEnvoiEnCours(false);
    }
  }

  if (envoye) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center">
        <div className="flex size-16 items-center justify-center rounded-full bg-primary/10">
          <CheckCircle2 className="size-8 text-primary" aria-hidden="true" />
        </div>
        <h1
          ref={titreSucces}
          tabIndex={-1}
          className="text-2xl font-bold outline-none"
        >
          Demande envoyée !
        </h1>
        <p className="text-pretty text-muted-foreground">
          Nous allons examiner votre clé et vous enverrons un devis par email
          dans les meilleurs délais.
        </p>
        <LienBouton href="/" className="mt-2">
          Retour à l&apos;accueil
        </LienBouton>
      </div>
    );
  }

  return (
    <div className="lg:grid lg:grid-cols-[1fr_1.3fr] lg:items-start lg:gap-16">
      {/* Colonne gauche : présentation et conseils photo, fixe pendant le défilement sur desktop */}
      <div className="flex flex-col gap-8 lg:sticky lg:top-32">
        <div className="flex flex-col gap-3">
          <Badge variant="secondary" className="w-fit">
            Devis en ligne
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            <span className="text-primary">Clé classique</span> (non brevetée)
          </h1>
          <p className="text-lg text-pretty text-muted-foreground">
            Obtenez un devis personnalisé sans vous déplacer : quelques photos
            de votre clé suffisent, nous nous occupons du reste.
          </p>
        </div>

        <section
          aria-labelledby="conseils-photo-titre"
          className="flex flex-col gap-4"
        >
          <h2 id="conseils-photo-titre" className="text-sm font-semibold">
            Comment prendre vos photos
          </h2>
          <ul role="list" className="flex flex-col gap-4">
            {etapesPhoto.map(({ icon: Icon, titre }) => (
              <li key={titre} className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10">
                  <Icon className="size-4.5 text-primary" aria-hidden="true" />
                </span>
                <span className="text-sm">{titre}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Colonne droite : le formulaire, une seule carte.
          Un vrai <form> : la touche Entrée envoie, le navigateur propose l'autoremplissage. */}
      <form
        onSubmit={handleEnvoyer}
        noValidate
        className="mt-10 flex flex-col gap-6 rounded-2xl border bg-card p-6 shadow-sm sm:p-8 lg:mt-0"
      >
        <p className="text-sm text-muted-foreground">
          Tous les champs sont obligatoires.
        </p>

        {/* Coordonnées */}
        <div
          role="group"
          aria-labelledby="etape-coordonnees"
          className="flex flex-col gap-4"
        >
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground"
            >
              1
            </span>
            <h2 id="etape-coordonnees" className="text-base font-semibold">
              <span className="sr-only">Étape 1 : </span>
              Vos coordonnées
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="nom">Nom</Label>
              <Input
                id="nom"
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                autoComplete="family-name"
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="prenom">Prénom</Label>
              <Input
                id="prenom"
                value={prenom}
                onChange={(e) => setPrenom(e.target.value)}
                autoComplete="given-name"
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="telephone">Téléphone</Label>
              <Input
                id="telephone"
                type="tel"
                value={telephone}
                onChange={(e) => setTelephone(e.target.value)}
                autoComplete="tel"
                required
              />
            </div>
          </div>
        </div>

        <Separator />

        {/* Photos */}
        <div
          role="group"
          aria-labelledby="etape-photos"
          className="flex flex-col gap-4"
        >
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground"
            >
              2
            </span>
            <h2 id="etape-photos" className="text-base font-semibold">
              <span className="sr-only">Étape 2 : </span>
              Photos de votre clé
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <ChampPhoto
              id="photo-face"
              label="Photo de face"
              fichier={photoFace}
              onChange={setPhotoFace}
              onErreur={setErreur}
            />
            <ChampPhoto
              id="photo-cote"
              label="Photo de côté"
              fichier={photoCote}
              onChange={setPhotoCote}
              onErreur={setErreur}
            />
          </div>
        </div>

        <Separator />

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

        <div className="min-h-[65px]">{widget}</div>

        <MessageErreur message={erreur} />

        <div className="flex flex-col items-center gap-3 sm:items-start">
          <Button
            type="submit"
            size="lg"
            className="group h-12 w-full cursor-pointer gap-2 px-8 text-base motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.97] sm:w-auto"
            disabled={envoiEnCours}
          >
            {envoiEnCours ? (
              <Spinner className="size-4" />
            ) : (
              <Send
                aria-hidden="true"
                className="size-4 transition-transform duration-200 motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-rotate-12"
              />
            )}
            {envoiEnCours ? "Envoi en cours…" : "Envoyer ma demande"}
          </Button>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck aria-hidden="true" className="size-3.5" />
            Devis gratuit et sans engagement - réponse rapide
          </p>
        </div>
      </form>
    </div>
  );
}
