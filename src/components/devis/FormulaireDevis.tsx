"use client";

import { useState } from "react";
import { Camera, CheckCircle2, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { uploaderPhotoDevis, creerDemandeDevis } from "@/lib/devis/actions";
import Link from "next/link";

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

      {/* Tutoriel */}
      <div className="flex flex-col gap-4 rounded-lg border bg-muted/30 p-5">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <Camera className="size-4" />
          Comment prendre vos photos
        </h2>
        <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
          <li className="flex items-start gap-2">
            <KeyRound className="mt-0.5 size-4 shrink-0" />
            Posez la clé sur un fond uni et bien éclairé.
          </li>
          <li className="flex items-start gap-2">
            <KeyRound className="mt-0.5 size-4 shrink-0" />
            Prenez une photo de face (le panneton bien visible) et une photo de
            côté (l&apos;épaisseur des dents visible).
          </li>
          <li className="flex items-start gap-2">
            <KeyRound className="mt-0.5 size-4 shrink-0" />
            Évitez les photos floues ou trop éloignées.
          </li>
        </ul>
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
