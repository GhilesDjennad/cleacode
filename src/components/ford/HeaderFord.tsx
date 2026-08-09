"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartFord } from "@/lib/ford/CartFordContext";
import { CartFordSheet } from "@/components/ford/CartFordSheet";
import { AccesProMenu } from "@/components/acces-pro/AccesProMenu";

export function HeaderFord() {
  const { nombreArticles } = useCartFord();
  const [panierOuvert, setPanierOuvert] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/catalogue-ford" className="flex items-center gap-2">
          <Image
            src="/images/logo_cleacode_no_background.svg"
            alt="Cleacode"
            width={200}
            height={44}
          />
        </Link>

        <div className="flex items-center gap-5">
          <AccesProMenu />
          <Button
            variant="outline"
            size="icon"
            className="group relative cursor-pointer"
            onClick={() => setPanierOuvert(true)}
          >
            <ShoppingCart className="size-5 transition-transform duration-200 group-hover:-rotate-12 group-hover:scale-110" />
            {nombreArticles > 0 && (
              <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                {nombreArticles}
              </span>
            )}
          </Button>
        </div>
      </div>

      <CartFordSheet open={panierOuvert} onOpenChange={setPanierOuvert} />
    </header>
  );
}
