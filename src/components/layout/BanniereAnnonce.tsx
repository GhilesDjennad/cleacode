import { BanniereAnnonceVue } from "@/components/layout/BanniereAnnonceVue";
import { lireAnnonce } from "@/lib/annonce/lireAnnonce";

export async function BanniereAnnonce() {
  const annonce = await lireAnnonce();
  if (!annonce?.actif || !annonce.message) return null;

  return <BanniereAnnonceVue message={annonce.message} />;
}
