import type { Metadata } from "next";
import { HeroPlaques } from "@/components/sections/plaques-immatriculation/HeroPlaques";
import { ServicesPlaques } from "@/components/sections/plaques-immatriculation/ServicesPlaques";
import { ConformitePlaques } from "@/components/sections/plaques-immatriculation/ConformitePlaques";
import { CtaPlaques } from "@/components/sections/plaques-immatriculation/CtaPlaques";

export const metadata: Metadata = {
  title: "Plaques d'immatriculation à Paris – Cleacode",
  description:
    "Fabrication et pose de plaques d'immatriculation homologuées pour voitures et deux-roues à Paris.",
};

export default function PlaquesImmatriculationPage() {
  return (
    <main>
      <HeroPlaques />
      <ServicesPlaques />
      <ConformitePlaques />
      <CtaPlaques />
    </main>
  );
}
