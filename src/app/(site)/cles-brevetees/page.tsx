import type { Metadata } from "next";
import { HeroClesBrevetees } from "@/components/sections/cles-brevetees/HeroClesBrevetees";
import { PresentationEtDossierClesBrevetees } from "@/components/sections/cles-brevetees/PresentationEtDossierClesBrevetees";
import { CtaClesBrevetees } from "@/components/sections/cles-brevetees/CtaClesBrevetees";

export const metadata: Metadata = {
  title: "Clés brevetées à Paris - Cleacode",
  description:
    "Duplication de clés brevetées à Paris, avec ou sans carte de propriété. Dossier alternatif accepté sous conditions.",
};

export default function ClesBreveteesPage() {
  return (
    <main>
      <HeroClesBrevetees />
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2 md:items-stretch">
          <PresentationEtDossierClesBrevetees />
          <CtaClesBrevetees />
        </div>
      </section>
    </main>
  );
}
