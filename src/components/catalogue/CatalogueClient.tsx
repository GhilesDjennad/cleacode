"use client";

import { useState, useMemo, useRef } from "react";
import { KeyRound, LayoutGrid } from "lucide-react";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationEllipsis,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Badge } from "@/components/ui/badge";

import { KeyCard } from "@/components/catalogue/KeyCard";
import {
  FiltresCatalogue,
  type FiltresState,
} from "@/components/catalogue/FiltresCatalogue";
import { CartSheet } from "@/components/catalogue/CartSheet";
import type { CleBrevetee } from "@/lib/types/catalogue";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";

const CLES_PAR_PAGE = 12;

const filtresVides: FiltresState = {
  reference: "",
  marque: "",
  marqueSecondaire: "",
  modele: "",
};

type CatalogueClientProps = {
  data: CleBrevetee[];
};

function pagesAAfficher(
  pageActuelle: number,
  totalPages: number,
): (number | "ellipsis")[] {
  const pages: (number | "ellipsis")[] = [];
  const voisins = 1;

  pages.push(1);

  if (pageActuelle - voisins > 2) {
    pages.push("ellipsis");
  }

  for (
    let p = Math.max(2, pageActuelle - voisins);
    p <= Math.min(totalPages - 1, pageActuelle + voisins);
    p++
  ) {
    pages.push(p);
  }

  if (pageActuelle + voisins < totalPages - 1) {
    pages.push("ellipsis");
  }

  if (totalPages > 1) {
    pages.push(totalPages);
  }

  return pages;
}

export function CatalogueClient({ data }: CatalogueClientProps) {
  const [filtresAppliques, setFiltresAppliques] =
    useState<FiltresState>(filtresVides);

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const page = Number(searchParams.get("page")) || 1;

  const [panierOuvert, setPanierOuvert] = useState(false);
  const resultatsRef = useRef<HTMLDivElement>(null);

  const marquesDisponibles = useMemo(
    () => [...new Set(data.map((c) => c.marquePrincipale))].sort(),
    [data],
  );
  const marquesSecondairesDisponibles = useMemo(
    () =>
      [
        ...new Set(data.map((c) => c.marqueAlternative).filter(Boolean)),
      ].sort() as string[],
    [data],
  );

  const clesFiltrees = useMemo(() => {
    return data.filter((cle) => {
      const matchReference =
        filtresAppliques.reference === "" ||
        cle.reference
          .toLowerCase()
          .includes(filtresAppliques.reference.toLowerCase());
      const matchMarque =
        filtresAppliques.marque === "" ||
        cle.marquePrincipale === filtresAppliques.marque;
      const matchMarqueSecondaire =
        filtresAppliques.marqueSecondaire === "" ||
        cle.marqueAlternative === filtresAppliques.marqueSecondaire;
      const matchModele =
        filtresAppliques.modele === "" ||
        cle.modele
          .toLowerCase()
          .includes(filtresAppliques.modele.toLowerCase());
      return (
        matchReference && matchMarque && matchMarqueSecondaire && matchModele
      );
    });
  }, [data, filtresAppliques]);

  function handleChercher(filtres: FiltresState) {
    setFiltresAppliques(filtres);
    allerPage(1);
  }

  function handleReinitialiser() {
    setFiltresAppliques(filtresVides);
    allerPage(1);
  }

  const totalPages = Math.max(
    1,
    Math.ceil(clesFiltrees.length / CLES_PAR_PAGE),
  );
  const clesPage = clesFiltrees.slice(
    (page - 1) * CLES_PAR_PAGE,
    page * CLES_PAR_PAGE,
  );

  function allerPage(nouvellePage: number) {
    const params = new URLSearchParams(searchParams.toString());
    if (nouvellePage <= 1) {
      params.delete("page");
    } else {
      params.set("page", String(nouvellePage));
    }
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  }

  function changerPage(nouvellePage: number) {
    allerPage(nouvellePage);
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
          <LayoutGrid className="size-6 text-primary" />
        </div>
        <Badge variant="secondary">Catalogue</Badge>
        <h1 className="text-2xl font-bold sm:text-3xl">
          Catalogue clés brevetées
        </h1>
        <p className="max-w-xl text-muted-foreground">
          Parcourez notre sélection de clés brevetées disponibles à la
          reproduction.
        </p>
      </motion.div>

      <FiltresCatalogue
        onChercher={handleChercher}
        onReinitialiser={handleReinitialiser}
        marquesDisponibles={marquesDisponibles}
        marquesSecondairesDisponibles={marquesSecondairesDisponibles}
      />

      <div ref={resultatsRef} className="mt-8 flex w-full flex-col gap-4">
        {/* Compteur de résultats */}
        <div className="flex items-center justify-end">
          <Badge variant="secondary" className="font-normal">
            {clesFiltrees.length} résultat
            {clesFiltrees.length !== 1 ? "s" : ""}
          </Badge>
        </div>

        {/* Grille ou état vide, hauteur minimale garantie */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${JSON.stringify(filtresAppliques)}-${page}`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.25 }}
            className="grid w-full min-h-100 grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 xl:grid-cols-4"
          >
            {clesPage.length > 0 ? (
              clesPage.map((cle) => <KeyCard key={cle.reference} cle={cle} />)
            ) : (
              <div className="col-span-full flex min-h-100 w-full flex-col items-center justify-center gap-2 text-center text-muted-foreground">
                <KeyRound className="size-10 text-muted-foreground/40" />
                <p>Aucune clé ne correspond à votre recherche.</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {totalPages > 1 && (
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() => changerPage(Math.max(1, page - 1))}
                  className={
                    page === 1
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer"
                  }
                />
              </PaginationItem>
              {pagesAAfficher(page, totalPages).map((p, i) =>
                p === "ellipsis" ? (
                  <PaginationItem key={`ellipsis-${i}`}>
                    <PaginationEllipsis />
                  </PaginationItem>
                ) : (
                  <PaginationItem key={p}>
                    <PaginationLink
                      onClick={() => changerPage(p)}
                      isActive={p === page}
                      className="cursor-pointer"
                    >
                      {p}
                    </PaginationLink>
                  </PaginationItem>
                ),
              )}
              <PaginationItem>
                <PaginationNext
                  onClick={() => changerPage(Math.min(totalPages, page + 1))}
                  className={
                    page === totalPages
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer"
                  }
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        )}
      </div>

      <CartSheet open={panierOuvert} onOpenChange={setPanierOuvert} />
    </main>
  );
}
