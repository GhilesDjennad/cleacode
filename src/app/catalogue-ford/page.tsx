import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function CatalogueFordPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();

  if (!data?.claims) {
    redirect("/catalogue-ford/login");
  }

  const { data: client } = await supabase
    .from("clients")
    .select("numero_client, nom_societe")
    .eq("auth_user_id", data.claims.sub)
    .single();

  return (
    <main className="mx-auto max-w-3xl px-4 py-16 text-center">
      <h1 className="text-2xl font-bold">
        Bienvenue{client?.nom_societe ? `, ${client.nom_societe}` : ""} !
      </h1>
    </main>
  );
}
