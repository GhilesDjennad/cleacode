import Link from "next/link";
import Image from "next/image";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { createClient } from "@/lib/supabase/server";
import { Toaster } from "@/components/ui/sonner";
import { redirect } from "next/navigation";
import { verifierAdmin } from "@/lib/admin/verifierAdmin";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  if (!(await verifierAdmin())) {
    redirect("/admin/login");
  }
  const { data } = await supabase.auth.getClaims();
  const email = (data?.claims?.email as string) ?? "";

  return (
    <SidebarProvider>
      <AdminSidebar userEmail={email} />
      <main className="flex-1">
        <div className="sticky top-0 z-40 flex items-center border-b bg-background/80 p-4 backdrop-blur-md">
          <SidebarTrigger />
          <Link
            href="/admin/catalogue"
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          >
            <Image
              src="/images/logo_cleacode_no_background.svg"
              alt="Cleacode"
              width={200}
              height={44}
              priority
            />
          </Link>
        </div>
        {children}
      </main>
      <Toaster />
    </SidebarProvider>
  );
}
