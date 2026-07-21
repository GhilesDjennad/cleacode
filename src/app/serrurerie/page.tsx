import type { Metadata } from "next";
import { HeroSerrurerie } from "@/components/sections/serrurerie/HeroSerrurerie";
import { TravauxSerrurerie } from "@/components/sections/serrurerie/TravauxSerrurerie";
import { AssuranceSerrurerie } from "@/components/sections/serrurerie/AssuranceSerrurerie";
import { CtaSerrurerie } from "@/components/sections/serrurerie/CtaSerrurerie";

export const metadata: Metadata = {
  title: "Serrurerie à Paris - Cleacode",
  description:
    "Ouverture de porte, remplacement de serrure, pose de serrures agréées assurances. Intervention rapide à Paris 11e.",
};

export default function SerruerierPage() {
  return (
    <main>
      <HeroSerrurerie />
      <TravauxSerrurerie />
      <AssuranceSerrurerie />
      <CtaSerrurerie />
    </main>
  );
}
