"use client";

import { useState, useEffect } from "react";
import { motion } from "motion/react";

import {
  Sun,
  Camera,
  Focus,
  Info,
  CheckCircle2,
  X,
  ShieldCheck,
  UserRound,
  ImagePlus,
  Send,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { uploaderPhotoDevis, creerDemandeDevis } from "@/lib/devis/actions";
import Link from "next/link";

const etapesPhoto = [
  {
    icon: Sun,
    titre: "Fond uni, bonne lumière",
    description: "Posez la clé sur une surface unie, bien éclairée.",
  },
  {
    icon: Camera,
    titre: "Face et côté",
    description: "Une photo de face (panneton visible) et une de côté.",
  },
  {
    icon: Focus,
    titre: "Image nette",
    description: "Évitez les photos floues ou prises de trop loin.",
  },
];

const cercleVariants = {
  rest: { scale: 1 },
  hover: { scale: 1.1 },
};

const iconVariants = {
  rest: { rotate: 0, scale: 1 },
  hover: { rotate: -12, scale: 1.15 },
};

type ChampPhotoProps = {
  id: string;
  label: string;
  fichier: File | undefined;
  onChange: (fichier: File | undefined) => void;
};

function ChampPhoto({ id, label, fichier, onChange }: ChampPhotoProps) {
  const [apercu, setApercu] = useState<string | null>(null);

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
            className="shrink-0 cursor-pointer"
            onClick={() => onChange(undefined)}
          >
            <X className="size-4" />
          </Button>
        </div>
      ) : (
        <label
          htmlFor={id}
          className="group flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-primary/25 bg-primary/5 px-4 py-6 text-center transition-colors hover:border-primary/50 hover:bg-primary/10"
        >
          <div className="flex size-10 items-center justify-center rounded-full bg-primary/10 transition-colors group-hover:bg-primary/15">
            <ImagePlus className="size-5 text-primary" />
          </div>
          <p className="text-sm font-medium">Ajouter une photo</p>
          <p className="text-xs text-muted-foreground">
            JPEG ou PNG - 10 Mo maximum
          </p>
          <input
            id={id}
            type="file"
            accept=".jpg,.jpeg,.png"
            className="sr-only"
            onChange={(e) => onChange(e.target.files?.[0])}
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

  async function handleEnvoyer() {
    setErreur(null);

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

    setEnvoiEnCours(true);
    try {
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
      });

      if (!resultat.success) {
        setErreur("Une erreur est survenue, réessayez plus tard.");
        return;
      }

      setEnvoye(true);
    } finally {
      setEnvoiEnCours(false);
    }
  }

  if (envoye) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col items-center gap-4 py-16 text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{
            type: "spring",
            stiffness: 300,
            damping: 20,
            delay: 0.1,
          }}
          className="flex size-16 items-center justify-center rounded-full bg-primary/10"
        >
          <CheckCircle2 className="size-8 text-primary" />
        </motion.div>
        <h1 className="text-2xl font-bold">Demande envoyée !</h1>
        <p className="max-w-md text-muted-foreground">
          Nous allons examiner votre clé et vous enverrons un devis par email
          dans les meilleurs délais.
        </p>
        <Button render={<Link href="/" />} className="mt-2">
          Retour à l&apos;accueil
        </Button>
      </motion.div>
    );
  }

  return (
    <div className="lg:grid lg:grid-cols-[1fr_auto_1.3fr] lg:items-start lg:gap-8">
      {/* Colonne gauche — titre + tutoriel, fixe pendant le défilement sur desktop */}
      <div className="flex flex-col gap-6 lg:sticky lg:top-24">
        <div>
          <h1 className="mb-2 text-2xl font-bold sm:text-3xl">
            Clé classique (non brevetée)
          </h1>
          <p className="text-muted-foreground">
            Obtenez un devis personnalisé sans vous déplacer : quelques photos
            de votre clé suffisent, nous nous occupons du reste.
          </p>
        </div>

        {/* Tutoriel — schéma en 3 étapes */}
        <div className="flex flex-col gap-5 rounded-lg border border-primary/15 bg-primary/5 p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <Info className="size-4" />
            Comment prendre vos photos
          </h2>

          <div className="flex flex-col gap-6 sm:flex-row sm:items-start lg:flex-col lg:items-start">
            {etapesPhoto.flatMap((etape, index) => {
              const Icon = etape.icon;
              const step = (
                <motion.div
                  key={`etape-${etape.titre}`}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: index * 0.15 }}
                  className="flex items-start gap-3 sm:flex-1 sm:flex-col sm:items-center sm:text-center lg:flex-none lg:flex-row lg:items-start lg:text-left"
                >
                  <motion.div
                    initial="rest"
                    whileHover="hover"
                    variants={cercleVariants}
                    transition={{ duration: 0.2 }}
                    className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10"
                  >
                    <motion.span
                      variants={iconVariants}
                      className="inline-flex"
                    >
                      <Icon className="size-5 text-primary" />
                    </motion.span>
                  </motion.div>
                  <div className="flex flex-col gap-0.5 sm:items-center lg:items-start">
                    <p className="text-sm font-medium">{etape.titre}</p>
                    <p className="text-xs text-muted-foreground">
                      {etape.description}
                    </p>
                  </div>
                </motion.div>
              );

              if (index === etapesPhoto.length - 1) return [step];

              const ligne = (
                <motion.div
                  key={`ligne-${index}`}
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: index * 0.15 + 0.2 }}
                  className="hidden h-px w-10 shrink-0 origin-left bg-border sm:mt-5 sm:block lg:hidden"
                />
              );

              return [step, ligne];
            })}
          </div>
        </div>
      </div>

      {/* Séparateur central, desktop uniquement */}
      <Separator
        orientation="vertical"
        className="hidden self-stretch lg:block"
      />

      {/* Colonne droite — formulaire */}
      <div className="mt-8 flex flex-col gap-8 lg:mt-0">
        {/* Coordonnées */}
        <div className="flex flex-col gap-4">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <div className="flex size-6 items-center justify-center rounded-full bg-primary/10">
              <UserRound className="size-3.5 text-primary" />
            </div>
            Vos coordonnées
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="nom">Nom</Label>
              <Input
                id="nom"
                value={nom}
                onChange={(e) => setNom(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="prenom">Prénom</Label>
              <Input
                id="prenom"
                value={prenom}
                onChange={(e) => setPrenom(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="telephone">Téléphone</Label>
              <Input
                id="telephone"
                type="tel"
                value={telephone}
                onChange={(e) => setTelephone(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Photos */}
        <div className="flex flex-col gap-4">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <div className="flex size-6 items-center justify-center rounded-full bg-primary/10">
              <ImagePlus className="size-3.5 text-primary" />
            </div>
            Photos de votre clé
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <ChampPhoto
              id="photo-face"
              label="Photo de face"
              fichier={photoFace}
              onChange={setPhotoFace}
            />
            <ChampPhoto
              id="photo-cote"
              label="Photo de côté"
              fichier={photoCote}
              onChange={setPhotoCote}
            />
          </div>
        </div>

        {erreur && <p className="text-sm text-destructive">{erreur}</p>}

        <div className="flex flex-col items-center gap-2 lg:items-start">
          <motion.div
            className="w-full sm:w-fit"
            whileHover={!envoiEnCours ? { scale: 1.03 } : undefined}
            whileTap={!envoiEnCours ? { scale: 0.97 } : undefined}
            transition={{ duration: 0.2 }}
          >
            <Button
              size="lg"
              className="group w-full cursor-pointer sm:w-auto"
              onClick={handleEnvoyer}
              disabled={envoiEnCours}
            >
              {envoiEnCours ? (
                <Spinner className="size-4" />
              ) : (
                <Send className="size-4 transition-transform duration-200 group-hover:-rotate-12 group-hover:translate-x-0.5" />
              )}
              Envoyer ma demande
            </Button>
          </motion.div>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="size-3.5" />
            Devis gratuit et sans engagement - réponse rapide
          </p>
        </div>
      </div>
    </div>
  );
}
