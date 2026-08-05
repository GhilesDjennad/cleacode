"use client";

import { useState, useMemo, useRef } from "react";
import { Nfc } from "lucide-react";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationEllipsis,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { BadgeCard } from "./BadgeCard";
import { FiltresBadges, type FiltresBadgesState } from "./FiltresBadges";
import type { Badge } from "@/lib/types/badge";
import { useRouter, usePathname, useSearchParams } from "next/navigation";

const ITEMS_PAR_PAGE = 12;

const filtresVides: FiltresBadgesState = {
  marque: "",
};

type CatalogueBadgesClientProps = {
  data: Badge[];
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

export function CatalogueBadgesClient({ data }: CatalogueBadgesClientProps) {
  const [filtresAppliques, setFiltresAppliques] =
    useState<FiltresBadgesState>(filtresVides);

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const page = Number(searchParams.get("page")) || 1;

  const resultatsRef = useRef<HTMLDivElement>(null);

  const marquesDisponibles = useMemo(
    () => [...new Set(data.map((b) => b.marque))].sort(),
    [data],
  );

  const donneesFiltrees = useMemo(() => {
    return data.filter((b) => {
      return (
        filtresAppliques.marque === "" || b.marque === filtresAppliques.marque
      );
    });
  }, [data, filtresAppliques]);

  function handleChercher(filtres: FiltresBadgesState) {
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
      <h1 className="mb-8 text-2xl font-bold sm:text-3xl">
        Catalogue badges d&apos;accès
      </h1>

      <FiltresBadges
        onChercher={handleChercher}
        onReinitialiser={handleReinitialiser}
        marquesDisponibles={marquesDisponibles}
      />

      <div ref={resultatsRef} className="mt-8 flex w-full flex-col gap-6">
        <p className="text-sm text-muted-foreground">
          {donneesFiltrees.length} résultat
          {donneesFiltrees.length !== 1 ? "s" : ""} trouvé
          {donneesFiltrees.length !== 1 ? "s" : ""}
        </p>

        <div className="grid w-full min-h-100 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {donneesPage.length > 0 ? (
            donneesPage.map((b) => <BadgeCard key={b.id} badge={b} />)
          ) : (
            <div className="col-span-full flex min-h-100 w-full flex-col items-center justify-center gap-2 text-center text-muted-foreground">
              <Nfc className="size-10 text-muted-foreground/40" />
              <p>Aucun badge ne correspond à votre recherche.</p>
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
    </main>
  );
}
