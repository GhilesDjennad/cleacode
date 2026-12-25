"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export type ClientConnecte = {
  numeroClient: string;
  nomSociete?: string;
  accesFord: boolean;
};

export function useClientConnecte() {
  const [client, setClient] = useState<ClientConnecte | null>(null);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    const supabase = createClient();

    async function chargerClient() {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData?.user) {
        setClient(null);
        setChargement(false);
        return;
      }

      const { data } = await supabase
        .from("clients")
        .select("numero_client, nom_societe, types_client")
        .eq("auth_user_id", userData.user.id)
        .eq("actif", true)
        .maybeSingle();

      setClient(
        data
          ? {
              numeroClient: data.numero_client,
              nomSociete: data.nom_societe ?? undefined,
              accesFord: data.types_client?.includes("FORD") ?? false,
            }
          : null,
      );
      setChargement(false);
    }

    chargerClient();

    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      chargerClient();
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  return { client, chargement };
}
