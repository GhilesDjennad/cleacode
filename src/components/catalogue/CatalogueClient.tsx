"use client";

import { useState, useMemo, useRef } from "react";
import { KeyRound } from "lucide-react";
import { KeyCard } from "@/components/catalogue/KeyCard";
import {
  FiltresCatalogue,
  type FiltresState,
} from "@/components/catalogue/FiltresCatalogue";
import type { CleBrevetee } from "@/lib/types/catalogue";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { PaginationCatalogue } from "@/components/commun/PaginationCatalogue";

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

export function CatalogueClient({ data }: CatalogueClientProps) {
  const [filtresAppliques, setFiltresAppliques] =
    useState<FiltresState>(filtresVides);

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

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
  // Une adresse comme ?page=99 ou ?page=abc ne doit pas afficher un catalogue vide.
  const pageDemandee = Math.floor(Number(searchParams.get("page"))) || 1;
  const page = Math.min(Math.max(pageDemandee, 1), totalPages);
  const clesPage = clesFiltrees.slice(
    (page - 1) * CLES_PAR_PAGE,
    page * CLES_PAR_PAGE,
  );

  // Adresse d'une page, en gardant les autres paramètres de l'URL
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

  function defilerVersResultats() {
    const reduireMouvement = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    resultatsRef.current?.scrollIntoView({
      behavior: reduireMouvement ? "auto" : "smooth",
      block: "start",
    });
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-8 flex max-w-2xl flex-col gap-3">
        <h1 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
          <span className="text-primary">Catalogue</span> clés brevetées
        </h1>
        <p className="text-lg text-pretty text-muted-foreground">
          Parcourez notre sélection de clés brevetées disponibles à la
          reproduction.
        </p>
      </div>

      <FiltresCatalogue
        onChercher={handleChercher}
        onReinitialiser={handleReinitialiser}
        marquesDisponibles={marquesDisponibles}
        marquesSecondairesDisponibles={marquesSecondairesDisponibles}
      />

      <div ref={resultatsRef} className="mt-8 flex w-full flex-col gap-4">
        <h2 className="sr-only">Résultats</h2>

        {/* Compteur de résultats : annoncé par les lecteurs d'écran à chaque recherche */}
        <p role="status" className="text-sm text-muted-foreground">
          {clesFiltrees.length} résultat
          {clesFiltrees.length !== 1 ? "s" : ""}
        </p>

        {/* Liste ou état vide, hauteur minimale garantie */}
        {clesPage.length > 0 ? (
          <ul
            role="list"
            className="grid min-h-100 w-full grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 xl:grid-cols-4"
          >
            {clesPage.map((cle) => (
              <li key={cle.reference}>
                <KeyCard cle={cle} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex min-h-100 w-full flex-col items-center justify-center gap-2 text-center text-muted-foreground">
            <KeyRound
              className="size-10 text-muted-foreground/40"
              aria-hidden="true"
            />
            <p>Aucune clé ne correspond à votre recherche.</p>
          </div>
        )}

        <PaginationCatalogue
          page={page}
          totalPages={totalPages}
          hrefDePage={hrefDePage}
          onChangerPage={defilerVersResultats}
        />
      </div>
    </main>
  );
}
