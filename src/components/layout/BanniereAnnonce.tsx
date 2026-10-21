import { createClient } from "@/lib/supabase/server";
import { BanniereAnnonceVue } from "@/components/layout/BanniereAnnonceVue";

export async function BanniereAnnonce() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("annonce_site")
    .select("actif, message")
    .eq("id", 1)
    .single();

  if (!data?.actif || !data.message) return null;

  return <BanniereAnnonceVue message={data.message} />;
}
