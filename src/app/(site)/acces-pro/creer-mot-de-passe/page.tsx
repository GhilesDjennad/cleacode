import type { Metadata } from "next";
import { CadreAccesPro } from "@/components/acces-pro/BlocsAccesPro";
import { FormulaireCreationMotDePasse } from "@/components/acces-pro/FormulaireCreationMotDePasse";

export const metadata: Metadata = {
  title: "Créez votre mot de passe",
  description:
    "Dernière étape de l'ouverture de votre compte professionnel Cleacode.",
};

// Ouverte depuis le lien de l'e-mail d'invitation : ce lien ouvre la session
// qui permet d'enregistrer le mot de passe.
export default function CreerMotDePassePage() {
  return (
    <CadreAccesPro>
      <FormulaireCreationMotDePasse />
    </CadreAccesPro>
  );
}
