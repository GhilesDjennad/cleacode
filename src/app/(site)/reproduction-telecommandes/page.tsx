import type { Metadata } from "next";
import { HeroTelecommandes } from "@/components/sections/telecommandes/HeroTelecommandes";
import { TypesTelecommandes } from "@/components/sections/telecommandes/TypesTelecommandes";
import { CtaTelecommandes } from "@/components/sections/telecommandes/CtaTelecommandes";

export const metadata: Metadata = {
  title: "Reproduction de télécommandes à Paris – Cleacode",
  description:
    "Reproduction de télécommandes pour portails, portes de garage, barrières de parking et volets roulants à Paris.",
};

export default function TelecommandesPage() {
  return (
    <main>
      <HeroTelecommandes />
      <TypesTelecommandes />
      <CtaTelecommandes />
    </main>
  );
}
