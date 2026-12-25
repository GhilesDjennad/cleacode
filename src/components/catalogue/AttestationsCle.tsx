"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Download, FileText, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { getUrlPubliqueAttestation } from "@/lib/attestations/images";
import type { Attestation } from "@/lib/types/attestation";

type AttestationsCleProps = {
  attestations: Attestation[];
  reference: string;
};

// Un PDF introuvable répond par un message d'erreur, qu'il ne faut pas
// enregistrer à sa place
async function chargerPdf({ cheminFichier }: Attestation) {
  const reponse = await fetch(getUrlPubliqueAttestation(cheminFichier));
  if (!reponse.ok) throw new Error(`PDF injoignable (${reponse.status})`);
  return reponse.blob();
}

// Le PDF est sur un autre site (Supabase) : un lien direct l'ouvrirait dans un
// onglet. Une fois chargé ici, le navigateur l'enregistre.
function enregistrerFichier(contenu: Blob, nom: string) {
  const adresse = URL.createObjectURL(contenu);
  const lien = document.createElement("a");
  lien.href = adresse;
  lien.download = nom;
  lien.click();
  // Safari lit le fichier après le clic : l'adresse reste valable une minute
  setTimeout(() => URL.revokeObjectURL(adresse), 60_000);
}

export function AttestationsCle({
  attestations,
  reference,
}: AttestationsCleProps) {
  const [dialogOuvert, setDialogOuvert] = useState(false);
  const [selection, setSelection] = useState<string[]>([]);
  const [telechargementEnCours, setTelechargementEnCours] = useState(false);

  function ouvrirDialog() {
    // Toutes sélectionnées par défaut
    setSelection(attestations.map((a) => a.id));
    setDialogOuvert(true);
  }

  function basculerSelection(id: string) {
    setSelection((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  async function handleTelecharger() {
    setTelechargementEnCours(true);
    try {
      const choisies = attestations.filter((a) => selection.includes(a.id));
      const pdfs = await Promise.all(choisies.map(chargerPdf));

      if (choisies.length === 1) {
        enregistrerFichier(pdfs[0], `${choisies[0].nom}.pdf`);
      } else {
        // Plusieurs fichiers : regroupés dans un seul zip
        const JSZip = (await import("jszip")).default;
        const zip = new JSZip();
        choisies.forEach(({ nom }, rang) => zip.file(`${nom}.pdf`, pdfs[rang]));
        enregistrerFichier(
          await zip.generateAsync({ type: "blob" }),
          `attestations-${reference}.zip`,
        );
      }

      setDialogOuvert(false);
    } catch (err) {
      console.error("Erreur téléchargement attestations:", err);
      toast.error(
        "Le téléchargement a échoué. Vérifiez votre connexion, puis réessayez.",
      );
    } finally {
      setTelechargementEnCours(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={ouvrirDialog}
        className="group flex cursor-pointer items-center gap-3 rounded-lg border border-primary/20 bg-primary/5 p-3 text-left text-sm transition-[background-color,scale] outline-none hover:bg-primary/10 focus-visible:ring-3 focus-visible:ring-ring/50 motion-safe:hover:scale-[1.01] motion-safe:active:scale-[0.99]"
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 transition-colors group-hover:bg-primary/15">
          <Download aria-hidden="true" className="size-4 text-primary" />
        </span>
        <span>
          <span className="block font-medium">
            Télécharger l&apos;attestation sur l&apos;honneur
          </span>
          <span className="block text-xs text-muted-foreground">
            Modèle spécifique à cette clé, à compléter et joindre ci-dessous
          </span>
        </span>
      </button>

      <Dialog open={dialogOuvert} onOpenChange={setDialogOuvert}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Attestations disponibles</DialogTitle>
          </DialogHeader>

          <div
            role="group"
            aria-label="Attestations à télécharger"
            className="flex flex-col gap-2"
          >
            {attestations.map((a) => (
              <label
                key={a.id}
                className="flex cursor-pointer items-center gap-3 rounded-md border p-3 text-sm hover:bg-muted"
              >
                <Checkbox
                  checked={selection.includes(a.id)}
                  onCheckedChange={() => basculerSelection(a.id)}
                />
                <FileText
                  aria-hidden="true"
                  className="size-4 shrink-0 text-muted-foreground"
                />
                <span>{a.nom}</span>
              </label>
            ))}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              className="cursor-pointer motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.97]"
              onClick={() => setDialogOuvert(false)}
            >
              <X aria-hidden="true" className="size-4" />
              Annuler
            </Button>
            <Button
              type="button"
              className="cursor-pointer motion-safe:enabled:hover:scale-[1.03] motion-safe:enabled:active:scale-[0.97]"
              disabled={selection.length === 0 || telechargementEnCours}
              onClick={handleTelecharger}
            >
              {telechargementEnCours ? (
                <Spinner className="size-4" />
              ) : (
                <Download aria-hidden="true" className="size-4" />
              )}
              Télécharger
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
