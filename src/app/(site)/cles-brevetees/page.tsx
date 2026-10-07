import type { Metadata } from "next";
import { HeroClesBrevetees } from "@/components/sections/cles-brevetees/HeroClesBrevetees";
import { PresentationEtDossierClesBrevetees } from "@/components/sections/cles-brevetees/PresentationEtDossierClesBrevetees";
import { CtaClesBrevetees } from "@/components/sections/cles-brevetees/CtaClesBrevetees";

export const metadata: Metadata = {
  title: "Clés brevetées - Cleacode",
  description:
    "Duplication de clés brevetées, avec ou sans carte de propriété. Dossier alternatif accepté sous conditions.",
};

export default function ClesBreveteesPage() {
  return (
    <main>
      <HeroClesBrevetees />
      <PresentationEtDossierClesBrevetees />
      <CtaClesBrevetees />
    </main>
  );
}
