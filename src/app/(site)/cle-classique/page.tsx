import type { Metadata } from "next";
import { FormulaireDevis } from "@/components/devis/FormulaireDevis";

export const metadata: Metadata = {
  title: "Clé classique (non brevetée) - Cleacode",
  description:
    "Faites reproduire votre clé classique : Obtenez un devis personnalisé sans vous déplacer : quelques photos de votre clé suffisent, nous nous occupons du reste.",
};

export default function CleClassiquePage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:max-w-5xl lg:px-8">
      <FormulaireDevis />
    </main>
  );
}
