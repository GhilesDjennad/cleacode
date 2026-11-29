import type { Metadata } from "next";
import { EnTeteAttestations } from "@/components/admin/attestations/EnTeteAttestations";
import { AjouterAttestation } from "@/components/admin/attestations/FenetresAttestation";
import { ListeAttestations } from "@/components/admin/attestations/ListeAttestations";
import { chargerAttestations } from "@/lib/admin/attestations";

export const metadata: Metadata = {
  title: "Attestations sur l'honneur",
};

export default async function AdminAttestationsPage() {
  const attestations = await chargerAttestations();

  return (
    // Une liste se lit mieux sur une largeur limitée ; les lignes passent sur
    // une seule rangée dès que la place réelle le permet (requête de conteneur)
    <div className="@container/attestations flex w-full max-w-5xl flex-col gap-6 p-4 sm:p-6 lg:p-8">
      {/* Sans attestation, c'est l'état vide qui propose d'en ajouter une */}
      <EnTeteAttestations
        action={attestations.length > 0 ? <AjouterAttestation /> : null}
      />
      <ListeAttestations attestations={attestations} />
    </div>
  );
}
