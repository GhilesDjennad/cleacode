import { KeyCard } from "@/components/catalogue/KeyCard";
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

export default function CataloguePage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-2xl font-bold sm:text-3xl">
        Catalogue clés brevetées
      </h1>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {clesTest.map((cle) => (
          <KeyCard key={cle.reference} cle={cle} />
        ))}
      </div>
    </main>
  );
}
