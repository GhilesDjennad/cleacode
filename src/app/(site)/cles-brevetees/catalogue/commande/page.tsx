"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { CheckCircle2, AlertCircle, KeyRound } from "lucide-react";
import { useCart } from "@/lib/catalogue/CartContext";
import { JustificatifsDialog } from "@/components/catalogue/JustificatifsDialog";
import type { JustificatifsLigne } from "@/lib/types/catalogue";
import { creerSessionPaiement } from "@/lib/catalogue/actions";
import { Spinner } from "@/components/ui/spinner";

const justificatifsParDefaut: JustificatifsLigne = {
  aCarte: null,
  champsTexte: {},
  fichiers: {},
  complet: false,
};

export default function CommandePage() {
  const { lignes, total } = useCart();
  const [justificatifs, setJustificatifs] = useState<
    Record<string, JustificatifsLigne>
  >({});
  const [dialogOuvert, setDialogOuvert] = useState<string | null>(null);

  const [coordonnees, setCoordonnees] = useState({
    nom: "",
    prenom: "",
    email: "",
    telephone: "",
    rue: "",
    ville: "",
    codePostal: "",
  });

  const [isPending, startTransition] = useTransition();
  const [erreur, setErreur] = useState<string | null>(null);

  const searchParams = useSearchParams();
  const commandeAnnulee = searchParams.get("annule") === "1";

  function getJustificatifs(reference: string): JustificatifsLigne {
    return justificatifs[reference] ?? justificatifsParDefaut;
  }

  function enregistrerJustificatifs(
    reference: string,
    data: JustificatifsLigne,
  ) {
    setJustificatifs((prev) => ({ ...prev, [reference]: data }));
  }

  const ligneEnEdition = lignes.find((l) => l.cle.reference === dialogOuvert);
  const lignesAvecPrerequis = lignes.filter((l) => l.cle.prerequis.length > 0);

  if (lignes.length === 0) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <h1 className="mb-4 text-2xl font-bold sm:text-3xl">
          Récapitulatif de commande
        </h1>
        <p className="text-muted-foreground">Votre panier est vide.</p>
      </main>
    );
  }

  function handlePayer() {
    setErreur(null);

    if (
      !coordonnees.nom.trim() ||
      !coordonnees.prenom.trim() ||
      !coordonnees.email.trim() ||
      !coordonnees.telephone.trim() ||
      !coordonnees.rue.trim() ||
      !coordonnees.codePostal.trim() ||
      !coordonnees.ville.trim()
    ) {
      setErreur("Merci de remplir toutes vos coordonnées avant de payer.");
      return;
    }

    const emailValide = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(coordonnees.email);
    if (!emailValide) {
      setErreur("L'adresse email saisie n'est pas valide.");
      return;
    }

    startTransition(() => {
      creerSessionPaiement(lignes, coordonnees);
    });
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-2xl font-bold sm:text-3xl">
        Finaliser ma commande
      </h1>

      <div className="grid gap-8 lg:grid-cols-[1fr_380px] lg:items-start">
        {/* Colonne gauche — formulaire principal */}
        <div className="flex flex-col gap-6">
          {/* Coordonnées */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Vos coordonnées</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="nom">Nom</Label>
                <Input
                  id="nom"
                  value={coordonnees.nom}
                  onChange={(e) =>
                    setCoordonnees((p) => ({ ...p, nom: e.target.value }))
                  }
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="prenom">Prénom</Label>
                <Input
                  id="prenom"
                  value={coordonnees.prenom}
                  onChange={(e) =>
                    setCoordonnees((p) => ({ ...p, prenom: e.target.value }))
                  }
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={coordonnees.email}
                  onChange={(e) =>
                    setCoordonnees((p) => ({ ...p, email: e.target.value }))
                  }
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="telephone">Téléphone</Label>
                <Input
                  id="telephone"
                  type="tel"
                  value={coordonnees.telephone}
                  onChange={(e) =>
                    setCoordonnees((p) => ({
                      ...p,
                      telephone: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <Label htmlFor="rue">Adresse</Label>
                <Input
                  id="rue"
                  value={coordonnees.rue}
                  onChange={(e) =>
                    setCoordonnees((p) => ({ ...p, rue: e.target.value }))
                  }
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="codePostal">Code postal</Label>
                <Input
                  id="codePostal"
                  value={coordonnees.codePostal}
                  onChange={(e) =>
                    setCoordonnees((p) => ({
                      ...p,
                      codePostal: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="ville">Ville</Label>
                <Input
                  id="ville"
                  value={coordonnees.ville}
                  onChange={(e) =>
                    setCoordonnees((p) => ({ ...p, ville: e.target.value }))
                  }
                />
              </div>
            </CardContent>
          </Card>

          {/* Documents requis */}
          {lignesAvecPrerequis.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Documents requis</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col divide-y p-0">
                {lignesAvecPrerequis.map((ligne) => {
                  const justif = getJustificatifs(ligne.cle.reference);
                  return (
                    <div
                      key={ligne.cle.reference}
                      className="flex items-center justify-between gap-3 p-4"
                    >
                      <div className="flex items-center gap-3">
                        {justif.complet ? (
                          <CheckCircle2 className="size-5 shrink-0 text-green-600" />
                        ) : (
                          <AlertCircle className="size-5 shrink-0 text-amber-600" />
                        )}
                        <div>
                          <p className="text-sm font-medium">
                            {ligne.cle.marquePrincipale} {ligne.cle.modele}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {justif.complet
                              ? "Documents fournis"
                              : "Documents à fournir"}
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setDialogOuvert(ligne.cle.reference)}
                      >
                        {justif.complet ? "Modifier" : "Compléter"}
                      </Button>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Colonne droite — résumé de commande, sticky */}
        <Card className="lg:sticky lg:top-20">
          <CardHeader>
            <CardTitle className="text-base">Résumé de la commande</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {/* Mini-liste des articles */}
            <div className="flex flex-col gap-3">
              {lignes.map((ligne) => (
                <div
                  key={ligne.cle.reference}
                  className="flex items-center gap-3"
                >
                  <div className="relative aspect-square w-12 shrink-0 overflow-hidden rounded-md bg-muted">
                    {ligne.cle.image &&
                    (ligne.cle.image.startsWith("/") ||
                      ligne.cle.image.startsWith("http")) ? (
                      <Image
                        src={ligne.cle.image}
                        alt={`${ligne.cle.marquePrincipale} ${ligne.cle.modele}`}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <KeyRound className="size-5 text-muted-foreground/40" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 text-sm">
                    <p className="font-medium leading-tight">
                      {ligne.cle.marquePrincipale} {ligne.cle.modele}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Qté {ligne.quantite}
                    </p>
                  </div>
                  <span className="text-sm font-semibold">
                    {(ligne.cle.prix * ligne.quantite).toFixed(2)} €
                  </span>
                </div>
              ))}
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <span className="font-semibold">Total</span>
              <span className="text-xl font-bold text-primary">
                {total.toFixed(2)} €
              </span>
            </div>

            {commandeAnnulee && (
              <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                Le paiement a été annulé. Votre panier est toujours disponible,
                vous pouvez réessayer quand vous voulez.
              </div>
            )}
            {erreur && <p className="text-sm text-destructive">{erreur}</p>}

            <Button
              size="lg"
              className="w-full"
              onClick={handlePayer}
              disabled={isPending}
            >
              {isPending && <Spinner className="size-4" />}
              Payer {total.toFixed(2)} €
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Dialog justificatifs */}
      {ligneEnEdition && (
        <JustificatifsDialog
          cle={ligneEnEdition.cle}
          open={dialogOuvert !== null}
          onOpenChange={(open) => !open && setDialogOuvert(null)}
          valeurInitiale={getJustificatifs(ligneEnEdition.cle.reference)}
          onEnregistrer={(data) =>
            enregistrerJustificatifs(ligneEnEdition.cle.reference, data)
          }
        />
      )}
    </main>
  );
}
