import type { Metadata } from "next";
import { HeroClesAutoMoto } from "@/components/sections/cles-auto-moto/HeroClesAutoMoto";
import { ServicesClesAutoMoto } from "@/components/sections/cles-auto-moto/ServicesClesAutoMoto";
import { ArgumentTechniqueClesAutoMoto } from "@/components/sections/cles-auto-moto/ArgumentTechniqueClesAutoMoto";
import { CtaClesAutoMoto } from "@/components/sections/cles-auto-moto/CtaClesAutoMoto";

export const metadata: Metadata = {
  title: "Reproduction de clés auto/moto à Paris – Cleacode",
  description:
    "Reproduction de clés voiture, moto et scooter, avec ou sans puce électronique, à Paris.",
};

export default function ClesAutoMotoPage() {
  return (
    <main>
      <HeroClesAutoMoto />
      <ServicesClesAutoMoto />
      <ArgumentTechniqueClesAutoMoto />
      <CtaClesAutoMoto />
    </main>
  );
}
