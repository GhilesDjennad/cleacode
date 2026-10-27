"use client";

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationEllipsis,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

type PaginationCatalogueProps = {
  page: number;
  totalPages: number;
  onChangerPage: (nouvellePage: number) => void;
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

export function PaginationCatalogue({
  page,
  totalPages,
  onChangerPage,
}: PaginationCatalogueProps) {
  if (totalPages <= 1) return null;

  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            onClick={() => onChangerPage(Math.max(1, page - 1))}
            className={
              page === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"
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
                onClick={() => onChangerPage(p)}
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
            onClick={() => onChangerPage(Math.min(totalPages, page + 1))}
            className={
              page === totalPages
                ? "pointer-events-none opacity-50"
                : "cursor-pointer"
            }
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
