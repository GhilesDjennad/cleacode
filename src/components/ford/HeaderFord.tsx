"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingCart, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartFord } from "@/lib/ford/CartFordContext";
import { CartFordSheet } from "@/components/ford/CartFordSheet";
import { createClient } from "@/lib/supabase/client";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Car } from "lucide-react";

export function HeaderFord() {
  const router = useRouter();
  const { nombreArticles } = useCartFord();
  const [panierOuvert, setPanierOuvert] = useState(false);

  async function handleDeconnexion() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/catalogue-ford/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/catalogue-ford" className="flex items-center gap-2">
          <Image
            src="/images/logo_cleacode_no_background.svg"
            alt="Cleacode"
            width={140}
            height={31}
          />
        </Link>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            className="relative"
            onClick={() => setPanierOuvert(true)}
          >
            <ShoppingCart className="size-5" />
            {nombreArticles > 0 && (
              <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                {nombreArticles}
              </span>
            )}
          </Button>
          <Button variant="ghost" size="icon" onClick={handleDeconnexion}>
            <LogOut className="size-5" />
          </Button>
        </div>
      </div>

      <CartFordSheet open={panierOuvert} onOpenChange={setPanierOuvert} />
    </header>
  );
}
