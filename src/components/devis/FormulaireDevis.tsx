"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Sun, Camera, Focus, Info, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <CheckCircle2 className="size-12 text-primary" />
        <h1 className="text-2xl font-bold">Demande envoyée !</h1>
        <p className="text-muted-foreground">
          Nous allons examiner votre clé et vous enverrons un devis par email
          dans les meilleurs délais.
        </p>
        <Button render={<Link href="/" />} className="mt-2">
          Retour à l&apos;accueil
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="mb-2 text-2xl font-bold sm:text-3xl">
          Clé classique (non brevetée)
        </h1>
        <p className="text-muted-foreground">
          Obtenez un devis personnalisé sans vous déplacer : quelques photos de
          votre clé suffisent, nous nous occupons du reste.
        </p>
      </div>

      {/* Tutoriel — schéma en 3 étapes */}
      <div className="flex flex-col gap-5 rounded-lg border bg-muted/30 p-5">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <Info className="size-4" />
          Comment prendre vos photos
        </h2>

        <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
          {etapesPhoto.flatMap((etape, index) => {
            const Icon = etape.icon;
            const step = (
              <motion.div
                key={`etape-${etape.titre}`}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.15 }}
                className="flex items-start gap-3 sm:flex-1 sm:flex-col sm:items-center sm:text-center"
              >
                <motion.div
                  initial="rest"
                  whileHover="hover"
                  variants={cercleVariants}
                  transition={{ duration: 0.2 }}
                  className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10"
                >
                  <motion.span variants={iconVariants} className="inline-flex">
                    <Icon className="size-5 text-primary" />
                  </motion.span>
                </motion.div>
                <div className="flex flex-col gap-0.5 sm:items-center">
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
                className="hidden h-px w-10 shrink-0 origin-left bg-border sm:mt-5 sm:block"
              />
            );

            return [step, ligne];
          })}
        </div>
      </div>

      {/* Coordonnées */}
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

      {/* Photos */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="photo-face">Photo de face</Label>
          <Input
            id="photo-face"
            type="file"
            accept=".jpg,.jpeg,.png"
            onChange={(e) => setPhotoFace(e.target.files?.[0])}
          />
          <p className="text-xs text-muted-foreground">
            JPEG ou PNG - 10 Mo maximum
          </p>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="photo-cote">Photo de côté</Label>
          <Input
            id="photo-cote"
            type="file"
            accept=".jpg,.jpeg,.png"
            onChange={(e) => setPhotoCote(e.target.files?.[0])}
          />
          <p className="text-xs text-muted-foreground">
            JPEG ou PNG - 10 Mo maximum
          </p>
        </div>
      </div>

      {erreur && <p className="text-sm text-destructive">{erreur}</p>}

      <Button size="lg" onClick={handleEnvoyer} disabled={envoiEnCours}>
        {envoiEnCours && <Spinner className="size-4" />}
        Envoyer ma demande
      </Button>
    </div>
  );
}
