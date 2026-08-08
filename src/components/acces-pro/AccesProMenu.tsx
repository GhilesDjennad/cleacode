"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Briefcase, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { createClient } from "@/lib/supabase/client";

type ClientConnecte = {
  numeroClient: string;
  nomSociete?: string;
};

export function AccesProMenu() {
  const router = useRouter();
  const pathname = usePathname();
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
        .select("numero_client, nom_societe")
        .eq("auth_user_id", userData.user.id)
        .eq("actif", true)
        .maybeSingle();

      setClient(
        data
          ? {
              numeroClient: data.numero_client,
              nomSociete: data.nom_societe ?? undefined,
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

  async function handleDeconnexion() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  if (chargement) {
    return null;
  }

  if (!client) {
    return (
      <Button
        variant="outline"
        size="sm"
        render={
          <Link
            href={`/acces-pro/login?redirect=${encodeURIComponent(pathname)}`}
          />
        }
      >
        <Briefcase className="size-4" />
        Accès pro
      </Button>
    );
  }

  const initiale = (client.nomSociete || client.numeroClient)[0].toUpperCase();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="icon" className="rounded-full" />}
      >
        <Avatar className="size-8">
          <AvatarFallback>{initiale}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={handleDeconnexion}>
          <LogOut className="size-4" />
          Se déconnecter
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
