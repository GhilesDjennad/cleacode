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
    .select("numero_client, prenom, nom")
    .eq("auth_user_id", data.claims.sub)
    .single();

  return (
    <main className="mx-auto max-w-3xl px-4 py-16 text-center">
      <h1 className="text-2xl font-bold">
        Bienvenue{client?.prenom ? `, ${client.prenom}` : ""} !
      </h1>
      <p className="mt-2 text-muted-foreground">
        Numéro client : {client?.numero_client}
      </p>
      <p className="mt-6 text-sm text-muted-foreground">
        Le catalogue FORD arrive très bientôt.
      </p>
    </main>
  );
}
