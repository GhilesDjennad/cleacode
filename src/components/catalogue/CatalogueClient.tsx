"use client";

import { useState, useMemo, useRef } from "react";
import { ShoppingCart, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationEllipsis,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

import { KeyCard } from "@/components/catalogue/KeyCard";
import { Filtres, type FiltresState } from "@/components/catalogue/Filtres";
import { CartSheet } from "@/components/catalogue/CartSheet";
import { useCart } from "@/lib/catalogue/CartContext";
import type { CleBrevetee } from "@/lib/types/catalogue";

const CLES_PAR_PAGE = 12;

type CatalogueClientProps = {
  data: CleBrevetee[];
};

function pagesAAfficher(
  pageActuelle: number,
  totalPages: number,
): (number | "ellipsis")[] {
  const pages: (number | "ellipsis")[] = [];
  const voisins = 1; // pages visibles de chaque côté de la page actuelle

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
  const [filtres, setFiltres] = useState<FiltresState>({
    recherche: "",
    marques: [],
    modeles: [],
  });
  const [page, setPage] = useState(1);
  const [panierOuvert, setPanierOuvert] = useState(false);
  const { nombreArticles } = useCart();
  const resultatsRef = useRef<HTMLDivElement>(null);

  const marquesDisponibles = useMemo(
    () => [...new Set(data.map((c) => c.marquePrincipale))],
    [data],
  );
  const modelesDisponibles = useMemo(
    () => [...new Set(data.map((c) => c.modele))],
    [data],
  );

  const clesFiltrees = useMemo(() => {
    return data.filter((cle) => {
      const matchRecherche =
        filtres.recherche === "" ||
        cle.reference.toLowerCase().includes(filtres.recherche.toLowerCase()) ||
        cle.modele.toLowerCase().includes(filtres.recherche.toLowerCase());
      const matchMarque =
        filtres.marques.length === 0 ||
        filtres.marques.includes(cle.marquePrincipale);
      const matchModele =
        filtres.modeles.length === 0 || filtres.modeles.includes(cle.modele);
      return matchRecherche && matchMarque && matchModele;
    });
  }, [data, filtres]);

  const totalPages = Math.max(
    1,
    Math.ceil(clesFiltrees.length / CLES_PAR_PAGE),
  );
  const clesPage = clesFiltrees.slice(
    (page - 1) * CLES_PAR_PAGE,
    page * CLES_PAR_PAGE,
  );

  function changerPage(nouvellePage: number) {
    setPage(nouvellePage);
    resultatsRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      {/* Header dédié catalogue */}
      <div className="mb-8 flex w-full items-center justify-between">
        <h1 className="text-2xl font-bold sm:text-3xl">
          Catalogue clés brevetées
        </h1>
        <Button
          variant="outline"
          size="icon"
          className="relative shrink-0"
          onClick={() => setPanierOuvert(true)}
        >
          <ShoppingCart className="size-5" />
          {nombreArticles > 0 && (
            <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
              {nombreArticles}
            </span>
          )}
        </Button>
      </div>

      <div className="grid w-full gap-8 md:grid-cols-[240px_1fr]">
        {/* Filtres, position sticky */}
        <aside className="h-fit w-full md:sticky md:top-20">
          <Filtres
            filtres={filtres}
            onFiltresChange={(f) => {
              setFiltres(f);
              setPage(1);
            }}
            marquesDisponibles={marquesDisponibles}
            modelesDisponibles={modelesDisponibles}
          />
        </aside>

        <div ref={resultatsRef} className="flex w-full min-w-0 flex-col gap-6">
          {/* Compteur de résultats */}
          <p className="text-sm text-muted-foreground">
            {clesFiltrees.length} résultat{clesFiltrees.length !== 1 ? "s" : ""}{" "}
            trouvé
            {clesFiltrees.length !== 1 ? "s" : ""}
          </p>

          {/* Grille ou état vide, hauteur minimale garantie */}
          <div className="grid w-full min-h-100 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {clesPage.length > 0 ? (
              clesPage.map((cle) => <KeyCard key={cle.reference} cle={cle} />)
            ) : (
              <div className="col-span-full flex min-h-100 w-full flex-col items-center justify-center gap-2 text-center text-muted-foreground">
                <KeyRound className="size-10 text-muted-foreground/40" />
                <p>Aucune clé ne correspond à votre recherche.</p>
              </div>
            )}
          </div>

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
      </div>

      <CartSheet open={panierOuvert} onOpenChange={setPanierOuvert} />
    </main>
  );
}
