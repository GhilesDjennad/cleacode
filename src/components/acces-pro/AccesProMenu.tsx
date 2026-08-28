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
import { motion } from "motion/react";

type ClientConnecte = {
  numeroClient: string;
  nomSociete?: string;
};

type AccesProMenuProps = {
  variant?: "header" | "menu";
  onNavigate?: () => void;
};

export function AccesProMenu({
  variant = "header",
  onNavigate,
}: AccesProMenuProps) {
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
    onNavigate?.();
    router.push("/");
    router.refresh();
  }

  if (chargement) {
    return null;
  }

  if (variant === "menu") {
    if (!client) {
      return (
        <Link
          href={`/acces-pro/login?redirect=${encodeURIComponent(pathname)}`}
          className="group/link relative flex items-center gap-1.5 py-1 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <Briefcase className="size-4 transition-transform duration-200 group-hover/link:-rotate-12 group-hover/link:scale-110" />
          Accès pro
          <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-primary transition-transform duration-200 group-hover/link:scale-x-100" />
        </Link>
      );
    }

    return (
      <button
        type="button"
        onClick={handleDeconnexion}
        className="flex w-full items-center gap-2 rounded-md px-2 py-2.5 text-left text-sm hover:bg-muted"
      >
        <LogOut className="size-4 text-muted-foreground" />
        Se déconnecter ({client.nomSociete || client.numeroClient})
      </button>
    );
  }

  if (!client) {
    return (
      <Link
        href={`/acces-pro/login?redirect=${encodeURIComponent(pathname)}`}
        className="group/link relative flex items-center gap-1.5 py-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <Briefcase className="size-4 transition-transform duration-200 group-hover/link:-rotate-12 group-hover/link:scale-110" />
        Accès pro
        <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-foreground transition-transform duration-200 group-hover/link:scale-x-100" />
      </Link>
    );
  }

  const initiale = (client.nomSociete || client.numeroClient)[0].toUpperCase();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="icon" className="rounded-full" />}
      >
        <motion.span
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className="inline-flex"
        >
          <Avatar className="size-7 cursor-pointer">
            <AvatarFallback className="text-xs">{initiale}</AvatarFallback>
          </Avatar>
        </motion.span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-40">
        <DropdownMenuItem onClick={handleDeconnexion}>
          <LogOut className="size-4" />
          Se déconnecter
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
