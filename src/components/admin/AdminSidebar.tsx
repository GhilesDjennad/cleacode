"use client";

import Link from "next/link";
import Image from "next/image";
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
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { createClient } from "@/lib/supabase/client";

const groupesMenu = [
  {
    label: "Clés brevetées",
    items: [
      { title: "Catalogue", url: "/admin/catalogue", icon: KeyRound },
      { title: "Commandes", url: "/admin/commandes", icon: ShoppingBag },
    ],
  },
  {
    label: "FORD",
    items: [
      { title: "Catalogue", url: "/admin/catalogue-ford", icon: Car },
      { title: "Commandes", url: "/admin/commandes-ford", icon: FileStack },
      { title: "Factures", url: "/admin/factures-ford", icon: Receipt },
    ],
  },
  {
    label: null,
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

  const initiale = userEmail ? userEmail[0].toUpperCase() : "?";

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <Sidebar>
      <SidebarHeader className="border-b border-sidebar-border bg-background p-4">
        <Link
          href="/admin/catalogue"
          className="flex items-center justify-center"
        >
          <Image
            src="/images/logo_cleacode_no_background.svg"
            alt="Cleacode"
            width={150}
            height={33}
            priority
          />
        </Link>
      </SidebarHeader>
      <SidebarContent>
        {groupesMenu.map((groupe, index) => (
          <SidebarGroup key={groupe.label ?? `groupe-${index}`}>
            {groupe.label && (
              <SidebarGroupLabel>{groupe.label}</SidebarGroupLabel>
            )}
            <SidebarGroupContent>
              <SidebarMenu>
                {groupe.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <SidebarMenuItem key={item.url}>
                      <SidebarMenuButton
                        render={<Link href={item.url} />}
                        isActive={pathname === item.url}
                      >
                        <Icon />
                        <span>{item.title}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger render={<SidebarMenuButton />}>
                <Avatar className="size-6">
                  <AvatarFallback>{initiale}</AvatarFallback>
                </Avatar>
                <span className="truncate">{userEmail}</span>
                <ChevronUp className="ml-auto size-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                side="top"
                className="w-[--radix-popper-anchor-width]"
              >
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="size-4" />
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
