import type { Metadata } from "next";
import { HeroTelecommandes } from "@/components/sections/telecommandes/HeroTelecommandes";
import { TypesTelecommandes } from "@/components/sections/telecommandes/TypesTelecommandes";
import { CommentObtenirTelecommandeBadge } from "@/components/sections/telecommandes/CommentObtenirTelecommandeBadge";

export const metadata: Metadata = {
  title: "Reproduction de télécommandes et badges à Paris - Cleacode",
  description:
    "Faites reproduire votre télécommande ou votre badge rapidement, et gardez toujours un double sous la main.",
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
