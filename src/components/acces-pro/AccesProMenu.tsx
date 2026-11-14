"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Briefcase, LogOut } from "lucide-react";
import { LienNav } from "@/components/commun/LienNav";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { useClientConnecte } from "@/hooks/useClientConnecte";

type AccesProMenuProps = {
  variant?: "header" | "menu";
  onNavigate?: () => void;
  // Variante "menu" : classes d'une ligne du menu mobile. Le Header les
  // fournit pour que toutes les lignes du menu soient identiques.
  classeLigne?: string;
};

// Icône d'une ligne du menu mobile : même comportement que les autres lignes.
const iconeLigne =
  "size-4 shrink-0 text-muted-foreground transition-colors group-hover/ligne:text-primary";

export function AccesProMenu({
  variant = "header",
  onNavigate,
  classeLigne,
}: AccesProMenuProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { client, chargement } = useClientConnecte();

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

  const hrefConnexion = `/acces-pro/login?redirect=${encodeURIComponent(pathname)}`;

  if (variant === "menu") {
    if (!client) {
      return (
        <Link href={hrefConnexion} onClick={onNavigate} className={classeLigne}>
          <Briefcase className={iconeLigne} />
          Accès pro
        </Link>
      );
    }

    return (
      <button
        type="button"
        onClick={handleDeconnexion}
        className={cn(classeLigne, "w-full cursor-pointer text-left")}
      >
        <LogOut className={iconeLigne} />
        Se déconnecter ({client.nomSociete || client.numeroClient})
      </button>
    );
  }

  if (!client) {
    return (
      <LienNav
        href={hrefConnexion}
        className="flex items-center gap-1.5 py-1 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <Briefcase className="size-4 transition-transform duration-200 group-hover/lien:scale-110 group-hover/lien:-rotate-12" />
        Accès pro
      </LienNav>
    );
  }

  const initiale = (client.nomSociete || client.numeroClient)
    .charAt(0)
    .toUpperCase();

  return (
    <DropdownMenu>
      {/* Le bouton mesure 36 px (bordure comprise) : after:-inset-1.25 porte sa
          zone cliquable à 44 px sans changer son apparence. L'agrandissement de
          l'avatar passe par le CSS (group) : un motion.span avec whileTap
          recevrait tabindex="0" et ajouterait un arrêt de Tab dans le bouton. */}
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="group relative rounded-full after:absolute after:-inset-1.25"
            aria-label="Menu du compte"
          />
        }
      >
        <Avatar className="size-7 cursor-pointer transition-transform duration-200 group-hover:scale-110 group-active:scale-95 motion-reduce:transition-none">
          <AvatarFallback className="text-xs">{initiale}</AvatarFallback>
        </Avatar>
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
