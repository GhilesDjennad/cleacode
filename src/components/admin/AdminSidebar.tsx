"use client";

import { Fragment } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  KeyRound,
  ShoppingBag,
  LogOut,
  ChevronUp,
  Megaphone,
  Users,
  Car,
  FileStack,
  FileQuestion,
  Receipt,
  LayoutDashboard,
  FileText,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { createClient } from "@/lib/supabase/client";

const groupesMenu = [
  {
    label: null,
    items: [
      {
        title: "Accueil",
        url: "/admin",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    label: "Clés brevetées",
    items: [
      { title: "Catalogue", url: "/admin/catalogue", icon: KeyRound },
      { title: "Attestations", url: "/admin/attestations", icon: FileText },
      { title: "Commandes", url: "/admin/commandes", icon: ShoppingBag },
    ],
  },
  {
    label: "FORD",
    pro: true,
    items: [
      { title: "Catalogue", url: "/admin/catalogue-ford", icon: Car },
      { title: "Commandes", url: "/admin/commandes-ford", icon: FileStack },
      { title: "Factures", url: "/admin/factures-ford", icon: Receipt },
    ],
  },
  {
    label: "Autres",
    items: [
      {
        title: "Demandes de devis",
        url: "/admin/demandes-devis",
        icon: FileQuestion,
      },
      { title: "Clients PRO", url: "/admin/clients", icon: Users },
      { title: "Annonce", url: "/admin/annonce", icon: Megaphone },
    ],
  },
];

type AdminSidebarProps = {
  userEmail: string;
};

export function AdminSidebar({ userEmail }: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { setOpenMobile } = useSidebar();

  const initiale = userEmail ? userEmail[0].toUpperCase() : "?";

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <Sidebar>
      <SidebarContent>
        {groupesMenu.map((groupe, index) => (
          <Fragment key={groupe.label ?? `groupe-${index}`}>
            {index > 0 && (
              <Separator className="my-1 ml-2 !w-8 bg-sidebar-border" />
            )}
            <SidebarGroup>
              {groupe.label && (
                <SidebarGroupLabel className="flex items-center gap-1.5">
                  {groupe.label}
                  {groupe.pro && (
                    <Badge
                      variant="secondary"
                      className="h-4 px-1.5 text-[10px]"
                    >
                      Pro
                    </Badge>
                  )}
                </SidebarGroupLabel>
              )}
              <SidebarGroupContent>
                <SidebarMenu>
                  {groupe.items.map((item) => {
                    const Icon = item.icon;
                    const estActif = pathname === item.url;
                    return (
                      <SidebarMenuItem key={item.url}>
                        <SidebarMenuButton
                          render={
                            <Link
                              href={item.url}
                              aria-current={estActif ? "page" : undefined}
                            />
                          }
                          isActive={estActif}
                          onClick={() => setOpenMobile(false)}
                          className="data-active:bg-sidebar-primary data-active:text-sidebar-primary-foreground"
                        >
                          <Icon aria-hidden="true" />
                          <span>{item.title}</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </Fragment>
        ))}
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger render={<SidebarMenuButton />}>
                <Avatar className="size-6">
                  <AvatarFallback className="bg-sidebar-primary font-semibold text-sidebar-primary-foreground">
                    {initiale}
                  </AvatarFallback>
                </Avatar>
                <span className="truncate">{userEmail}</span>
                <ChevronUp className="ml-auto size-4" aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top">
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="size-4" aria-hidden="true" />
                  Se déconnecter
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
