import type { Metadata } from "next";
import { HeroTelecommandes } from "@/components/sections/telecommandes/HeroTelecommandes";
import { TypesTelecommandes } from "@/components/sections/telecommandes/TypesTelecommandes";
import { CommentObtenirTelecommandeBadge } from "@/components/sections/telecommandes/CommentObtenirTelecommandeBadge";

export const metadata: Metadata = {
  title: "Reproduction de télécommandes et badges à Paris - Cleacode",
  description:
    "Reproduction de télécommandes pour portails, portes de garage, barrières de parking et volets roulants, ainsi que de badges d'accès à Paris.",
};

export default function TelecommandesPage() {
  return (
    <main>
      <HeroTelecommandes />
      <TypesTelecommandes />
      <CommentObtenirTelecommandeBadge />
    </main>
  );
}
