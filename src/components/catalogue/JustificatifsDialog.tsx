"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { PREREQUIS_CONFIG } from "@/lib/catalogue/prerequis";
import { DOSSIER_ALTERNATIF } from "@/lib/catalogue/dossierAlternatif";
import type { CleBrevetee, JustificatifsLigne } from "@/lib/types/catalogue";

type JustificatifsDialogProps = {
  cle: CleBrevetee;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  valeurInitiale: JustificatifsLigne;
  onEnregistrer: (data: JustificatifsLigne) => void;
};

// TODO: remplacer par la vraie info du compte pro connecté, une fois l'auth pro en place
const estProfessionnel = false;

export function JustificatifsDialog({
  cle,
  open,
  onOpenChange,
  valeurInitiale,
  onEnregistrer,
}: JustificatifsDialogProps) {
  const [aCarte, setACarte] = useState<boolean | null>(valeurInitiale.aCarte);
  const [fichierCarte, setFichierCarte] = useState<File | undefined>(
    valeurInitiale.fichierCarte,
  );
  const [champsTexte, setChampsTexte] = useState<Record<string, string>>(
    valeurInitiale.champsTexte,
  );
  const [fichiers, setFichiers] = useState<Record<string, File>>(
    valeurInitiale.fichiers,
  );

  const prerequisAvecChamp = cle.prerequis.filter(
    (p) => PREREQUIS_CONFIG[p].affichage !== "information",
  );
  const prerequisInfo = cle.prerequis.filter(
    (p) => PREREQUIS_CONFIG[p].affichage === "information",
  );

  const documentsDossier = DOSSIER_ALTERNATIF.filter(
    (doc) => !doc.proUniquement || estProfessionnel,
  );

  function handleEnregistrer() {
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

    const complet = prerequisComplets && carteComplete;

    onEnregistrer({ aCarte, fichierCarte, champsTexte, fichiers, complet });
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[85vh] flex-col">
        <DialogHeader>
          <DialogTitle>
            Justificatifs — {cle.marquePrincipale} {cle.modele}
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto">
          {/* Section 1 — Informations requises (toujours affichée) */}
          {(prerequisAvecChamp.length > 0 || prerequisInfo.length > 0) && (
            <div className="flex flex-col gap-4">
              <h3 className="text-sm font-semibold">Informations requises</h3>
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

          {/* Section 2 — Carte de propriété ou dossier alternatif */}
          <div className="flex flex-col gap-4">
            <h3 className="text-sm font-semibold">Carte de propriété</h3>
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
        </div>

        <DialogFooter>
          <Button onClick={handleEnregistrer} disabled={aCarte === null}>
            Enregistrer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
