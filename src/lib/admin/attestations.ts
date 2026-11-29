import { listerAttestations } from "@/lib/attestations/actions";
import { gererErreurChargement } from "@/lib/chargement";
import { createClient } from "@/lib/supabase/server";
import type { Attestation } from "@/lib/types/attestation";

const CONTEXTE = "Attestations sur l'honneur";

// Une clé du catalogue qui propose l'attestation à ses clients
export type CleLiee = { reference: string; marque: string; modele: string };

export type AttestationAvecCles = Attestation & {
  // Les clés dont la fiche propose ce PDF
  cles: CleLiee[];
};

// Les attestations de A à Z, chacune avec les clés qui la demandent
// (cles_brevetees.attestations contient les identifiants des attestations)
export async function chargerAttestations(): Promise<AttestationAvecCles[]> {
  const supabase = await createClient();
  const [liste, { data: cles, error }] = await Promise.all([
    listerAttestations(),
    supabase
      .from("cles_brevetees")
      .select("reference, marque_principale, modele, attestations")
      .not("attestations", "is", null),
  ]);
  if (!liste.success)
    throw new Error(`${CONTEXTE} : la liste n'a pas pu être lue.`);
  if (error) gererErreurChargement(error, `${CONTEXTE} – clés du catalogue`);

  const clesParAttestation = new Map<string, CleLiee[]>();
  for (const cle of cles ?? []) {
    for (const id of cle.attestations ?? []) {
      const liees = clesParAttestation.get(id) ?? [];
      liees.push({
        reference: cle.reference,
        marque: cle.marque_principale,
        modele: cle.modele,
      });
      clesParAttestation.set(id, liees);
    }
  }

  return liste.attestations
    .map((attestation) => ({
      ...attestation,
      cles: clesParAttestation.get(attestation.id) ?? [],
    }))
    .sort((a, b) => a.nom.localeCompare(b.nom, "fr", { sensitivity: "base" }));
}
