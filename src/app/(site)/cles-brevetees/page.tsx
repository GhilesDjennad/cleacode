import type { Metadata } from "next";
import { HeroClesBrevetees } from "@/components/sections/cles-brevetees/HeroClesBrevetees";
import { PresentationClesBrevetees } from "@/components/sections/cles-brevetees/PresentationClesBrevetees";
import { DossierAlternatifClesBrevetees } from "@/components/sections/cles-brevetees/DossierAlternatifClesBrevetees";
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
      <PresentationClesBrevetees />
      <DossierAlternatifClesBrevetees />
      <CtaClesBrevetees />
    </main>
  );
}
