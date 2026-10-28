import { createClient } from "@/lib/supabase/server";
import { BanniereAnnonceVue } from "@/components/layout/BanniereAnnonceVue";

export async function BanniereAnnonce() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("annonce_site")
    .select("actif, message")
    .eq("id", 1)
    .maybeSingle();

  // La bannière est facultative : en cas de panne on la masque (jamais
  // d'erreur ici, sinon toutes les pages publiques tomberaient), mais on
  // journalise pour que la panne reste visible.
  if (error) {
    console.error("Erreur chargement banniere annonce:", error);
    return null;
  }
  if (!data?.actif || !data.message) return null;

  return <BanniereAnnonceVue message={data.message} />;
}
