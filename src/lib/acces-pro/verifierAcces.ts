import { createClient } from "@/lib/supabase/server";

type ResultatVerification =
  | {
      autorise: true;
      client: {
        id: string;
        numeroClient: string;
        nomSociete?: string;
        email?: string;
      };
    }
  | { autorise: false; raison: "non_connecte" | "mauvais_type" };

export async function verifierAccesPro(
  typeRequis: string,
): Promise<ResultatVerification> {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user;

  if (!user) {
    return { autorise: false, raison: "non_connecte" };
  }

  const { data: client } = await supabase
    .from("clients")
    .select("id, numero_client, nom_societe, types_client")
    .eq("auth_user_id", user.id)
    .eq("actif", true)
    .maybeSingle();

  if (!client || !client.types_client?.includes(typeRequis)) {
    return { autorise: false, raison: "mauvais_type" };
  }

  return {
    autorise: true,
    client: {
      id: client.id,
      numeroClient: client.numero_client,
      nomSociete: client.nom_societe ?? undefined,
      email: user.email,
    },
  };
}
