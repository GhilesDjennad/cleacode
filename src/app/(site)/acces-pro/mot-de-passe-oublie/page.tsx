import type { Metadata } from "next";
import { CadreAccesPro } from "@/components/acces-pro/BlocsAccesPro";
import { FormulaireMotDePasseOublie } from "@/components/acces-pro/FormulaireMotDePasseOublie";

export const metadata: Metadata = {
  title: "Mot de passe oublié",
  description:
    "Recevez par e-mail un lien pour choisir un nouveau mot de passe pour votre espace professionnel Cleacode.",
};

export default function MotDePasseOubliePage() {
  return (
    <CadreAccesPro>
      <FormulaireMotDePasseOublie />
    </CadreAccesPro>
  );
}
