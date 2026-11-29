"use client";

import { useState, useMemo, useRef } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Car } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CatalogueFordCard } from "./CatalogueFordCard";
import { FiltresFord, type FiltresFordState } from "./FiltresFord";
import type { CleFord } from "@/lib/types/cle-ford";
import { motion, AnimatePresence } from "motion/react";
import { PaginationCatalogue } from "@/components/commun/PaginationCatalogue";

const ITEMS_PAR_PAGE = 12;
const filtresVides: FiltresFordState = { reference: "" };

type CatalogueFordClientProps = {
  data: CleFord[];
};

export function CatalogueFordClient({ data }: CatalogueFordClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const page = Number(searchParams.get("page")) || 1;

  const [filtresAppliques, setFiltresAppliques] =
    useState<FiltresFordState>(filtresVides);
  const resultatsRef = useRef<HTMLDivElement>(null);

  const donneesFiltrees = useMemo(() => {
    const r = filtresAppliques.reference.toLowerCase();
    return data.filter((c) => {
      if (r === "") return true;
      return (
        c.referenceCleacode.toLowerCase().includes(r) ||
        c.referencesFord.some((ref) => ref.toLowerCase().includes(r))
      );
    });
  }, [data, filtresAppliques]);

  function hrefDePage(nouvellePage: number) {
    const params = new URLSearchParams(searchParams.toString());
    if (nouvellePage <= 1) {
      params.delete("page");
    } else {
      params.set("page", String(nouvellePage));
    }
    const requete = params.toString();
    return requete ? `${pathname}?${requete}` : pathname;
  }

  function allerPage(nouvellePage: number) {
    router.push(hrefDePage(nouvellePage), { scroll: false });
  }

  function handleChercher(filtres: FiltresFordState) {
    setFiltresAppliques(filtres);
    allerPage(1);
  }

  function handleReinitialiser() {
    setFiltresAppliques(filtresVides);
    allerPage(1);
  }

  const totalPages = Math.max(
    1,
    Math.ceil(donneesFiltrees.length / ITEMS_PAR_PAGE),
  );
  const donneesPage = donneesFiltrees.slice(
    (page - 1) * ITEMS_PAR_PAGE,
    page * ITEMS_PAR_PAGE,
  );

  function changerPage() {
    resultatsRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-8 flex flex-col items-center gap-3 text-center"
      >
        <div className="flex size-12 items-center justify-center rounded-full bg-primary/10">
          <Car className="size-6 text-primary" />
        </div>
        <Badge variant="secondary">Catalogue</Badge>
        <h1 className="text-2xl font-bold sm:text-3xl">Catalogue FORD</h1>
        <p className="max-w-xl text-muted-foreground">
          Parcourez notre sélection de clés FORD disponibles à la commande.
        </p>
      </motion.div>

      <FiltresFord
        onChercher={handleChercher}
        onReinitialiser={handleReinitialiser}
      />

      <div ref={resultatsRef} className="mt-8 flex w-full flex-col gap-4">
        <div className="flex items-center justify-end">
          <Badge variant="secondary" className="font-normal">
            {donneesFiltrees.length} résultat
            {donneesFiltrees.length !== 1 ? "s" : ""}
          </Badge>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={`${JSON.stringify(filtresAppliques)}-${page}`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.25 }}
            className="grid w-full min-h-100 grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 xl:grid-cols-4"
          >
            {donneesPage.length > 0 ? (
              donneesPage.map((c) => (
                <CatalogueFordCard key={c.id} cleFord={c} />
              ))
            ) : (
              <div className="col-span-full flex min-h-100 w-full flex-col items-center justify-center gap-2 text-center text-muted-foreground">
                <Car className="size-10 text-muted-foreground/40" />
                <p>Aucune clé ne correspond à votre recherche.</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <PaginationCatalogue
          page={page}
          totalPages={totalPages}
          hrefDePage={hrefDePage}
          onChangerPage={changerPage}
        />
      </div>
    </main>
  );
}
