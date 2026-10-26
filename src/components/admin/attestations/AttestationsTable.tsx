"use client";

import { useState, useMemo, useTransition } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FileText, Plus, RotateCw } from "lucide-react";
import { AttestationDetailSheet } from "./AttestationDetailSheet";
import { verifierUtilisationAttestation } from "@/lib/attestations/actions";
import type { Attestation } from "@/lib/types/attestation";
import { Spinner } from "@/components/ui/spinner";

type AttestationsTableProps = {
  data: Attestation[];
};

const ATTESTATION_VIERGE: Attestation = {
  id: "",
  nom: "",
  cheminFichier: "",
  createdAt: "",
};

export function AttestationsTable({ data }: AttestationsTableProps) {
  const router = useRouter();
  const [recherche, setRecherche] = useState("");
  const [attestationSelectionnee, setAttestationSelectionnee] =
    useState<Attestation | null>(null);
  const [sheetOuvert, setSheetOuvert] = useState(false);
  const [sheetKey, setSheetKey] = useState(0);

  const attestationsFiltrees = useMemo(() => {
    const r = recherche.toLowerCase();
    return data.filter((a) => a.nom.toLowerCase().includes(r));
  }, [data, recherche]);

  const [actualisationEnCours, startActualisation] = useTransition();

  function handleActualiser() {
    startActualisation(() => {
      router.refresh();
    });
  }

  function handleAjouter() {
    setSheetKey((k) => k + 1);
    setAttestationSelectionnee(ATTESTATION_VIERGE);
    setSheetOuvert(true);
  }

  function ouvrirDetail(attestation: Attestation) {
    setSheetKey((k) => k + 1);
    setAttestationSelectionnee(attestation);
    setSheetOuvert(true);
  }

  return (
    <>
      {/* Résultats + actions de page */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {attestationsFiltrees.length} résultat
          {attestationsFiltrees.length !== 1 ? "s" : ""}
        </p>

        <div className="flex items-center gap-2">
          <motion.div
            whileHover={!actualisationEnCours ? { scale: 1.03 } : undefined}
            whileTap={!actualisationEnCours ? { scale: 0.97 } : undefined}
          >
            <Button
              variant="outline"
              size="sm"
              className="cursor-pointer disabled:cursor-not-allowed"
              onClick={handleActualiser}
              disabled={actualisationEnCours}
            >
              {actualisationEnCours ? (
                <Spinner className="size-4" />
              ) : (
                <RotateCw className="size-4" aria-hidden="true" />
              )}
              Actualiser
            </Button>
          </motion.div>

          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <Button className="cursor-pointer" onClick={handleAjouter}>
              <Plus className="size-4" aria-hidden="true" /> Ajouter
            </Button>
          </motion.div>
        </div>
      </div>

      {/* Barre de recherche */}
      <div className="mb-6 flex flex-col gap-3 rounded-lg border bg-card p-4 sm:flex-row sm:items-center">
        <Input
          placeholder="Rechercher une attestation..."
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          className="w-full sm:max-w-xs"
        />
      </div>

      {/* Vue mobile */}
      <div className="flex flex-col gap-3 md:hidden">
        {attestationsFiltrees.length > 0 ? (
          attestationsFiltrees.map((a) => (
            <div
              key={a.id}
              className="flex cursor-pointer items-center gap-3 rounded-lg border bg-card p-4 shadow-sm transition-transform active:scale-[0.99]"
              onClick={() => ouvrirDetail(a)}
            >
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
                <FileText
                  className="size-5 text-primary"
                  aria-hidden="true"
                />{" "}
              </div>
              <div className="flex flex-col">
                <p className="font-medium">{a.nom}</p>
                <p className="text-xs text-muted-foreground">
                  Ajoutée le {new Date(a.createdAt).toLocaleDateString("fr-FR")}
                </p>
              </div>
            </div>
          ))
        ) : (
          <div className="rounded-lg border bg-card p-8 text-center text-muted-foreground">
            Aucune attestation trouvée.
          </div>
        )}
      </div>

      {/* Vue desktop */}
      <div className="hidden overflow-hidden rounded-md border bg-card md:block">
        {" "}
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nom</TableHead>
              <TableHead>Ajoutée le</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {attestationsFiltrees.length > 0 ? (
              attestationsFiltrees.map((a) => (
                <TableRow
                  key={a.id}
                  className="cursor-pointer"
                  onClick={() => ouvrirDetail(a)}
                >
                  <TableCell className="flex items-center gap-2 font-medium">
                    <FileText
                      className="size-4 text-muted-foreground"
                      aria-hidden="true"
                    />{" "}
                    {a.nom}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(a.createdAt).toLocaleDateString("fr-FR")}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={2}
                  className="h-24 text-center text-muted-foreground"
                >
                  Aucune attestation trouvée.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <AttestationDetailSheet
        key={sheetKey}
        attestation={attestationSelectionnee}
        open={sheetOuvert}
        onOpenChange={setSheetOuvert}
        onSaved={() => router.refresh()}
      />
    </>
  );
}
