"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { KeyRound, Minus, Plus } from "lucide-react";
import { PREREQUIS_CONFIG } from "@/lib/catalogue/prerequis";
import { DOSSIER_ALTERNATIF } from "@/lib/catalogue/dossierAlternatif";
import type { CleBrevetee } from "@/lib/types/catalogue";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/catalogue/CartContext";

const CLE_TEST: CleBrevetee = {
  reference: "C20AY1",
  marquePrincipale: "ABLOY",
  modele: "PROTEC",
  prix: 79.0,
  type: "INDIVIDUELLE",
  delaiLivraison: "8 à 10 jours",
  prerequis: ["FOURNIR LE N° DE CLE", "FOURNIR CARTE OU JUSTIFICATIFS"],
};

// TODO: remplacer par la vraie info du compte pro connecté, une fois l'auth pro en place
const estProfessionnel = false;

const SUPPLEMENT_SANS_CARTE = 24; // Valeur temporaire, à ajuster avec les vraies infos de l'oncle

export default function FicheClePage() {
  const cle = CLE_TEST;

  const [quantite, setQuantite] = useState(1);
  const [aCarte, setACarte] = useState<boolean | null>(null);
  const [fichierCarte, setFichierCarte] = useState<File | undefined>();
  const [champsTexte, setChampsTexte] = useState<Record<string, string>>({});
  const [fichiers, setFichiers] = useState<Record<string, File>>({});
  const { ajouter } = useCart();
  const router = useRouter();

  const prerequisAvecChamp = cle.prerequis.filter(
    (p) => PREREQUIS_CONFIG[p].affichage !== "information",
  );
  const prerequisInfo = cle.prerequis.filter(
    (p) => PREREQUIS_CONFIG[p].affichage === "information",
  );

  const documentsDossier = DOSSIER_ALTERNATIF.filter(
    (doc) => !doc.proUniquement || estProfessionnel,
  );

  const prerequisComplets = prerequisAvecChamp.every((p) => {
    const config = PREREQUIS_CONFIG[p];
    return config.affichage === "texte-libre"
      ? !!champsTexte[p]
      : !!fichiers[p];
  });

  const carteComplete =
    aCarte === true
      ? !!fichierCarte
      : aCarte === false
        ? documentsDossier.every((doc) => !!fichiers[doc.id])
        : false;

  const peutAjouter = prerequisComplets && carteComplete;

  const prixTotal =
    cle.prix * quantite + (aCarte === false ? SUPPLEMENT_SANS_CARTE : 0);

  function handleAjouter() {
    ajouter(cle, quantite);
    router.push("/cles-brevetees/catalogue");
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="grid gap-10 md:grid-cols-2">
        {/* Image */}
        <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl bg-muted">
          <KeyRound className="size-24 text-muted-foreground/30" />
        </div>

        {/* Infos + formulaire */}
        <div className="flex flex-col gap-6">
          <div>
            <p className="text-xs text-muted-foreground">
              Réf. {cle.reference}
            </p>
            <h1 className="text-2xl font-bold sm:text-3xl">
              {cle.marquePrincipale} {cle.modele}
            </h1>
            {cle.marqueAlternative && (
              <p className="text-sm text-muted-foreground">
                {cle.marqueAlternative}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Badge variant={cle.type === "PASSE" ? "secondary" : "default"}>
              {cle.type}
            </Badge>
            {cle.delaiLivraison && (
              <span className="text-sm text-muted-foreground">
                Délai : {cle.delaiLivraison}
              </span>
            )}
          </div>

          <p className="text-3xl font-bold text-primary">
            {cle.prix.toFixed(2)} €
          </p>

          <Separator />

          {/* Informations requises */}
          {(prerequisAvecChamp.length > 0 || prerequisInfo.length > 0) && (
            <div className="flex flex-col gap-4">
              <h2 className="text-sm font-semibold">Informations requises</h2>
              {prerequisAvecChamp.map((p) => {
                const config = PREREQUIS_CONFIG[p];
                return (
                  <div key={p} className="flex flex-col gap-1.5">
                    <Label htmlFor={p}>{config.label}</Label>
                    {config.affichage === "texte-libre" ? (
                      <Input
                        id={p}
                        value={champsTexte[p] ?? ""}
                        onChange={(e) =>
                          setChampsTexte((prev) => ({
                            ...prev,
                            [p]: e.target.value,
                          }))
                        }
                      />
                    ) : (
                      <>
                        <Input
                          id={p}
                          type="file"
                          onChange={(e) =>
                            setFichiers((prev) => ({
                              ...prev,
                              [p]: e.target.files?.[0] as File,
                            }))
                          }
                        />
                        {fichiers[p] && (
                          <p className="text-xs text-muted-foreground">
                            Fichier sélectionné : {fichiers[p].name}
                          </p>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
              {prerequisInfo.map((p) => (
                <p key={p} className="text-xs text-muted-foreground">
                  {PREREQUIS_CONFIG[p].label}
                </p>
              ))}
            </div>
          )}

          {(prerequisAvecChamp.length > 0 || prerequisInfo.length > 0) && (
            <Separator />
          )}

          {/* Carte de propriété */}
          <div className="flex flex-col gap-4">
            <h2 className="text-sm font-semibold">Carte de propriété</h2>
            <RadioGroup
              value={aCarte === null ? "" : aCarte ? "oui" : "non"}
              onValueChange={(val) => setACarte(val === "oui")}
            >
              <label className="flex items-center gap-2 text-sm">
                <RadioGroupItem value="oui" />
                J&apos;ai ma carte de propriété
              </label>
              <label className="flex items-center gap-2 text-sm">
                <RadioGroupItem value="non" />
                Je n&apos;ai pas ma carte de propriété
              </label>
            </RadioGroup>

            {aCarte === true && (
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="fichier-carte">Carte de propriété</Label>
                <Input
                  id="fichier-carte"
                  type="file"
                  onChange={(e) => setFichierCarte(e.target.files?.[0])}
                />
                {fichierCarte && (
                  <p className="text-xs text-muted-foreground">
                    Fichier sélectionné : {fichierCarte.name}
                  </p>
                )}
              </div>
            )}

            {aCarte === false && (
              <div className="flex flex-col gap-4">
                {documentsDossier.map((doc) => (
                  <div key={doc.id} className="flex flex-col gap-1.5">
                    <Label htmlFor={doc.id}>{doc.label}</Label>
                    <Input
                      id={doc.id}
                      type="file"
                      onChange={(e) =>
                        setFichiers((prev) => ({
                          ...prev,
                          [doc.id]: e.target.files?.[0] as File,
                        }))
                      }
                    />
                    {fichiers[doc.id] && (
                      <p className="text-xs text-muted-foreground">
                        Fichier sélectionné : {fichiers[doc.id].name}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <Separator />

          {/* Mini récapitulatif */}
          <div className="flex flex-col gap-1.5 rounded-lg border bg-muted/30 p-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">
                {cle.marquePrincipale} {cle.modele} × {quantite}
              </span>
              <span>{(cle.prix * quantite).toFixed(2)} €</span>
            </div>
            {aCarte === false && (
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">
                  Supplément absence de carte
                </span>
                <span>{SUPPLEMENT_SANS_CARTE.toFixed(2)} €</span>
              </div>
            )}
            <Separator className="my-1" />
            <div className="flex items-center justify-between font-semibold">
              <span>Total</span>
              <span className="text-primary">{prixTotal.toFixed(2)} €</span>
            </div>
          </div>

          {/* Quantité + Ajouter */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setQuantite((q) => Math.max(1, q - 1))}
              >
                <Minus className="size-4" />
              </Button>
              <span className="w-8 text-center">{quantite}</span>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setQuantite((q) => q + 1)}
              >
                <Plus className="size-4" />
              </Button>
            </div>
            <Button
              className="flex-1"
              size="lg"
              disabled={!peutAjouter}
              onClick={handleAjouter}
            >
              Ajouter au panier : {prixTotal.toFixed(2)} €
            </Button>
          </div>
          {!peutAjouter && (
            <p className="text-xs text-muted-foreground">
              Merci de compléter les informations et documents requis avant
              d&apos;ajouter au panier.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
