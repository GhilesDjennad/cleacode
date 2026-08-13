import type { Metadata } from "next";
import { HeroClesAutoMoto } from "@/components/sections/cles-auto-moto/HeroClesAutoMoto";
import { ServicesClesAutoMoto } from "@/components/sections/cles-auto-moto/ServicesClesAutoMoto";
import { CommentObtenirClesAutoMoto } from "@/components/sections/cles-auto-moto/CommentObtenirClesAutoMoto";

export const metadata: Metadata = {
  title: "Reproduction de clés auto/moto - Cleacode",
  description:
    "Reproduction de clés voiture, moto et scooter, avec ou sans puce électronique.",
};

export default function ClesAutoMotoPage() {
  return (
    <main>
      <HeroClesAutoMoto />
      <ServicesClesAutoMoto />
      <CommentObtenirClesAutoMoto />
    </main>
  );
}
