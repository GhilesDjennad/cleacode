import type { Metadata } from "next";
import { FormulaireDevis } from "@/components/devis/FormulaireDevis";

export const metadata: Metadata = {
  title: "Clé classique (non brevetée) - Cleacode",
  description:
    "Faites reproduire votre clé classique : envoyez-nous 2 photos, recevez un devis, payez en ligne.",
};

export default function CleClassiquePage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
      <FormulaireDevis />
    </main>
  );
}
