import type { Metadata } from "next";
import { CadreAccesPro } from "@/components/acces-pro/BlocsAccesPro";
import { FormulaireCreationMotDePasse } from "@/components/acces-pro/FormulaireCreationMotDePasse";

export const metadata: Metadata = {
  title: "Créez votre mot de passe",
  description:
    "Dernière étape de l'ouverture de votre compte professionnel Cleacode.",
};

type PageProps = {
  searchParams: Promise<{
    jeton?: string | string[];
    client?: string | string[];
  }>;
};

// Ouverte depuis le lien de l'e-mail d'invitation. Le jeton n'est vérifié qu'à
// l'envoi du formulaire (voir creationMotDePasse.ts).
export default async function CreerMotDePassePage({ searchParams }: PageProps) {
  const { jeton, client } = await searchParams;

  return (
    <CadreAccesPro>
      <FormulaireCreationMotDePasse
        jeton={typeof jeton === "string" ? jeton : ""}
        numeroInvite={typeof client === "string" ? client : ""}
      />
    </CadreAccesPro>
  );
}
