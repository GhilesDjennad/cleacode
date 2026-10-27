"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "motion/react";
import { ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartFord } from "@/lib/ford/CartFordContext";
import { CartFordSheet } from "@/components/ford/CartFordSheet";
import { AccesProMenu } from "@/components/acces-pro/AccesProMenu";
import { createClient } from "@/lib/supabase/client";

export function HeaderFord() {
  const { nombreArticles } = useCartFord();
  const [panierOuvert, setPanierOuvert] = useState(false);
  const [connecte, setConnecte] = useState(false);

  useEffect(() => {
    const supabase = createClient();

    async function verifierConnexion() {
      const { data } = await supabase.auth.getUser();
      // eslint-disable-next-line react-hooks/set-state-in-effect -- vérification unique de la session au montage, nécessaire pour synchroniser l'état React avec l'état réel côté serveur
      setConnecte(!!data?.user);
    }

    verifierConnexion();

    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      verifierConnexion();
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-card shadow-sm">
      {" "}
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/catalogue-ford" className="flex items-center gap-2">
          <Image
            src="/images/logo_cleacode_no_background.svg"
            alt="Cleacode"
            width={200}
            height={44}
            className="h-auto w-[200px]"
          />
        </Link>

        <div className="flex items-center gap-5">
          <AccesProMenu />
          {connecte && (
            <Button
              variant="outline"
              size="icon"
              className="group relative cursor-pointer transition-colors hover:border-primary/40 hover:bg-primary/5"
              aria-label={`Ouvrir le panier, ${nombreArticles} article${nombreArticles > 1 ? "s" : ""}`}
              onClick={() => setPanierOuvert(true)}
            >
              <ShoppingCart className="size-5 transition-transform duration-200 group-hover:-rotate-12 group-hover:scale-110" />
              <AnimatePresence>
                {nombreArticles > 0 && (
                  <motion.span
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={{
                      type: "spring",
                      stiffness: 500,
                      damping: 20,
                    }}
                    className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground"
                  >
                    {nombreArticles}
                  </motion.span>
                )}
              </AnimatePresence>
            </Button>
          )}
        </div>
      </div>
      <CartFordSheet open={panierOuvert} onOpenChange={setPanierOuvert} />
    </header>
  );
}
