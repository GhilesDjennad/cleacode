import { CatalogueTable } from "@/components/admin/catalogue/CatalogueTable";
import type { CleBrevetee } from "@/lib/types/catalogue";

const clesTest: CleBrevetee[] = [
  {
    reference: "VAC-RAD-001",
    marquePrincipale: "Vachette",
    marqueAlternative: "Radial NT",
    modele: "Radial NT",
    prix: 45,
    type: "INDIVIDUELLE",
    delaiLivraison: "8 à 10 jours",
    prerequis: ["FOURNIR CARTE OU JUSTIFICATIFS"],
    designation: "Vachette Radial",
  },
  {
    reference: "BRI-PASS-002",
    marquePrincipale: "Bricard",
    modele: "Série 6000",
    prix: 65,
    type: "PASSE",
    delaiLivraison: "10 à 15 jours",
    prerequis: [],
  },
];

export default function AdminCataloguePage() {
  return (
    <div className="p-6">
      <h1 className="mb-6 text-2xl font-bold">Gestion du catalogue</h1>
      <CatalogueTable data={clesTest} />
    </div>
  );
}
