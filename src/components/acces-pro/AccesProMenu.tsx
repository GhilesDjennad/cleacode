"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Briefcase, ChevronDown, LogOut } from "lucide-react";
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
  typesClient: string[];
};

const CATALOGUES_PAR_TYPE: Record<string, string> = {
  FORD: "/catalogue-ford",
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
        .select("numero_client, nom_societe, types_client")
        .eq("auth_user_id", userData.user.id)
        .eq("actif", true)
        .maybeSingle();

      setClient(
        data
          ? {
              numeroClient: data.numero_client,
              nomSociete: data.nom_societe ?? undefined,
              typesClient: data.types_client ?? [],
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
  const premierCatalogue = client.typesClient
    .map((t) => CATALOGUES_PAR_TYPE[t])
    .find(Boolean);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" size="sm" />}>
        <Avatar className="size-5">
          <AvatarFallback className="text-[10px]">{initiale}</AvatarFallback>
        </Avatar>
        <span className="max-w-32 truncate">
          {client.nomSociete || client.numeroClient}
        </span>
        <ChevronDown className="size-3.5" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {premierCatalogue && (
          <DropdownMenuItem render={<Link href={premierCatalogue} />}>
            <Briefcase className="size-4" />
            Mon catalogue
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onClick={handleDeconnexion}>
          <LogOut className="size-4" />
          Se déconnecter
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
