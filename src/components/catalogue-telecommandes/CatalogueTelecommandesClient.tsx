"use client";

import { useState, useMemo, useRef } from "react";
import { Radio } from "lucide-react";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationEllipsis,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { TelecommandeCard } from "./TelecommandeCard";
import {
  FiltresTelecommandes,
  type FiltresTelecommandesState,
} from "./FiltresTelecommandes";
import type { Telecommande } from "@/lib/types/telecommande";
import { useRouter, usePathname, useSearchParams } from "next/navigation";

const ITEMS_PAR_PAGE = 12;

const filtresVides: FiltresTelecommandesState = {
  marque: "",
  original: "",
  nombreBoutons: "",
};

type CatalogueTelecommandesClientProps = {
  data: Telecommande[];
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

export function CatalogueTelecommandesClient({
  data,
}: CatalogueTelecommandesClientProps) {
  const [filtresAppliques, setFiltresAppliques] =
    useState<FiltresTelecommandesState>(filtresVides);

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const page = Number(searchParams.get("page")) || 1;

  const resultatsRef = useRef<HTMLDivElement>(null);

  const marquesDisponibles = useMemo(
    () => [...new Set(data.map((t) => t.marque))].sort(),
    [data],
  );
  const nombresBoutonsDisponibles = useMemo(
    () =>
      [
        ...new Set(data.map((t) => t.nombreBoutons).filter((n) => n != null)),
      ].sort((a, b) => a! - b!) as number[],
    [data],
  );

  const donneesFiltrees = useMemo(() => {
    return data.filter((t) => {
      const matchMarque =
        filtresAppliques.marque === "" || t.marque === filtresAppliques.marque;
      const matchOriginal =
        filtresAppliques.original === "" ||
        t.original
          .toLowerCase()
          .includes(filtresAppliques.original.toLowerCase());
      const matchBoutons =
        filtresAppliques.nombreBoutons === "" ||
        t.nombreBoutons?.toString() === filtresAppliques.nombreBoutons;
      return matchMarque && matchOriginal && matchBoutons;
    });
  }, [data, filtresAppliques]);

  function handleChercher(filtres: FiltresTelecommandesState) {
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
        Catalogue télécommandes
      </h1>

      <FiltresTelecommandes
        onChercher={handleChercher}
        onReinitialiser={handleReinitialiser}
        marquesDisponibles={marquesDisponibles}
        nombresBoutonsDisponibles={nombresBoutonsDisponibles}
      />

      <div ref={resultatsRef} className="mt-8 flex w-full flex-col gap-6">
        <p className="text-sm text-muted-foreground">
          {donneesFiltrees.length} résultat
          {donneesFiltrees.length !== 1 ? "s" : ""} trouvé
          {donneesFiltrees.length !== 1 ? "s" : ""}
        </p>

        <div className="grid w-full min-h-100 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {donneesPage.length > 0 ? (
            donneesPage.map((t) => (
              <TelecommandeCard key={t.id} telecommande={t} />
            ))
          ) : (
            <div className="col-span-full flex min-h-100 w-full flex-col items-center justify-center gap-2 text-center text-muted-foreground">
              <Radio className="size-10 text-muted-foreground/40" />
              <p>Aucune télécommande ne correspond à votre recherche.</p>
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
