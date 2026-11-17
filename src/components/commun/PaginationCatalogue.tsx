"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
} from "@/components/ui/pagination";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type PaginationCatalogueProps = {
  page: number;
  totalPages: number;
  /** Adresse d'une page : chaque numéro est un vrai lien (nouvel onglet, robots). */
  hrefDePage: (page: number) => string;
  /** Appelé au clic sur un lien, par exemple pour remonter vers les résultats. */
  onChangerPage?: (page: number) => void;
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

// Précédent / Suivant : icône seule sur mobile (40 px), texte à partir de sm
const classeFleche = cn(
  buttonVariants({ variant: "ghost" }),
  "max-sm:size-10 max-sm:px-0",
);

export function PaginationCatalogue({
  page,
  totalPages,
  hrefDePage,
  onChangerPage,
}: PaginationCatalogueProps) {
  if (totalPages <= 1) return null;

  const precedenteExiste = page > 1;
  const suivanteExiste = page < totalPages;

  return (
    <Pagination aria-label="Pagination du catalogue">
      <PaginationContent>
        <PaginationItem aria-hidden={precedenteExiste ? undefined : true}>
          {precedenteExiste ? (
            <Link
              href={hrefDePage(page - 1)}
              scroll={false}
              onClick={() => onChangerPage?.(page - 1)}
              aria-label="Page précédente"
              className={classeFleche}
            >
              <ChevronLeft aria-hidden="true" />
              <span className="hidden sm:block">Précédent</span>
            </Link>
          ) : (
            <span className={cn(classeFleche, "pointer-events-none invisible")}>
              <ChevronLeft aria-hidden="true" />
              <span className="hidden sm:block">Précédent</span>
            </span>
          )}
        </PaginationItem>

        {/* Mobile : trop étroit pour tous les numéros, on affiche la position */}
        <PaginationItem className="px-3 text-sm text-muted-foreground sm:hidden">
          Page {page} sur {totalPages}
        </PaginationItem>

        {pagesAAfficher(page, totalPages).map((p, i) =>
          p === "ellipsis" ? (
            <PaginationItem key={`ellipsis-${i}`} className="max-sm:hidden">
              <PaginationEllipsis />
            </PaginationItem>
          ) : (
            <PaginationItem key={p} className="max-sm:hidden">
              <Link
                href={hrefDePage(p)}
                scroll={false}
                onClick={() => onChangerPage?.(p)}
                aria-label={`Page ${p}`}
                aria-current={p === page ? "page" : undefined}
                className={buttonVariants({
                  variant: p === page ? "outline" : "ghost",
                  size: "icon",
                })}
              >
                {p}
              </Link>
            </PaginationItem>
          ),
        )}

        <PaginationItem aria-hidden={suivanteExiste ? undefined : true}>
          {suivanteExiste ? (
            <Link
              href={hrefDePage(page + 1)}
              scroll={false}
              onClick={() => onChangerPage?.(page + 1)}
              aria-label="Page suivante"
              className={classeFleche}
            >
              <span className="hidden sm:block">Suivant</span>
              <ChevronRight aria-hidden="true" />
            </Link>
          ) : (
            <span className={cn(classeFleche, "pointer-events-none invisible")}>
              <span className="hidden sm:block">Suivant</span>
              <ChevronRight aria-hidden="true" />
            </span>
          )}
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
