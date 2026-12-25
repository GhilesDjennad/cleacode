import type { Metadata } from "next";
import { CadreAccesPro } from "@/components/acces-pro/BlocsAccesPro";
import { FormulaireCreationMotDePasse } from "@/components/acces-pro/FormulaireCreationMotDePasse";

export const metadata: Metadata = {
  title: "Nouveau mot de passe",
  description:
    "Choisissez un nouveau mot de passe pour votre espace professionnel Cleacode.",
};

type PageProps = {
  searchParams: Promise<{
    jeton?: string | string[];
    client?: string | string[];
  }>;
};

// Ouverte depuis le lien de l'e-mail « mot de passe oublié ». Le jeton n'est
// vérifié qu'à l'envoi du formulaire (voir creationMotDePasse.ts).
export default async function NouveauMotDePassePage({
  searchParams,
}: PageProps) {
  const { jeton, client } = await searchParams;

  return (
    <CadreAccesPro>
      <FormulaireCreationMotDePasse
        motif="oubli"
        jeton={typeof jeton === "string" ? jeton : ""}
        numeroInvite={typeof client === "string" ? client : ""}
      />
    </CadreAccesPro>
  );
}
