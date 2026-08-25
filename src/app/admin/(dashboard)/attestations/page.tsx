import { AttestationsTable } from "@/components/admin/attestations/AttestationsTable";
import { listerAttestations } from "@/lib/attestations/actions";

export default async function AttestationsPage() {
  const resultat = await listerAttestations();

  if (!resultat.success) {
    return (
      <div className="p-6">
        <p className="text-destructive">
          Erreur lors du chargement des attestations.
        </p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="mb-6 text-2xl font-bold">
        Attestations sur l&apos;honneur
      </h1>
      <AttestationsTable data={resultat.attestations} />
    </div>
  );
}
