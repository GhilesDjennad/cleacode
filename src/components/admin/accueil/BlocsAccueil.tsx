import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronRight,
  Minus,
  type LucideIcon,
} from "lucide-react";
import type { Comparable } from "@/lib/admin/accueil";
import { formaterPrix } from "@/lib/catalogue/formaterPrix";
import { cn } from "@/lib/utils";

// Les blocs de l'accueil de l'administration (composants serveur)

const NOMBRE = new Intl.NumberFormat("fr-FR");
const POURCENTAGE = new Intl.NumberFormat("fr-FR", {
  style: "percent",
  maximumFractionDigits: 0,
});

export const formaterNombre = (nombre: number) => NOMBRE.format(nombre);

type Format = "montant" | "nombre";

const formater = (valeur: number, format: Format) =>
  format === "montant" ? formaterPrix(valeur) : formaterNombre(valeur);

const carte = "rounded-xl border bg-card p-5 shadow-sm";

const lienDiscret =
  "rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

// --- À traiter ---

type PropsCarteATraiter = {
  href: string;
  icone: LucideIcon;
  titre: string;
  nombre: number;
  detail: string;
};

// Toute la carte mène à la liste ; à zéro, elle s'efface sans disparaître
export function CarteATraiter({
  href,
  icone: Icone,
  titre,
  nombre,
  detail,
}: PropsCarteATraiter) {
  const vide = nombre === 0;
  return (
    <Link
      href={href}
      className={cn(
        carte,
        "group flex flex-col transition-[border-color,box-shadow] hover:border-primary/30 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
      )}
    >
      <span className="flex items-start justify-between gap-3">
        <span
          className={cn(
            "flex size-10 items-center justify-center rounded-lg",
            vide
              ? "bg-muted text-muted-foreground"
              : "bg-primary/10 text-primary",
          )}
        >
          <Icone className="size-5" aria-hidden="true" />
        </span>
        <ChevronRight
          className="size-5 text-muted-foreground transition-transform motion-safe:group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </span>
      <span className="mt-4 font-medium">{titre}</span>
      <span
        className={cn(
          "mt-1 text-3xl font-semibold tabular-nums",
          vide && "text-muted-foreground",
        )}
      >
        {formaterNombre(nombre)}
      </span>
      <span className="mt-1 text-sm text-muted-foreground">{detail}</span>
    </Link>
  );
}

// Une information secondaire, sous les cartes
export function LienInfo({
  href,
  icone: Icone,
  children,
}: {
  href: string;
  icone: LucideIcon;
  children: ReactNode;
}) {
  return (
    <li>
      <Link
        href={href}
        className={cn(
          lienDiscret,
          "inline-flex items-center gap-2 py-1 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline",
        )}
      >
        <Icone className="size-4" aria-hidden="true" />
        {children}
      </Link>
    </li>
  );
}

// --- Activité de la période ---

type PropsEvolution = {
  valeur: Comparable;
  format: Format;
  surFonce?: boolean;
};

// L'écart avec la période précédente : en pourcentage pour un montant, en
// nombre pour un compte (sur de petits nombres, « +100 % » pour 1 → 2
// exagérerait). Une ligne vide pour « Tout », qui n'a pas de période
// précédente : les cartes gardent leur hauteur quand on change d'onglet.
export function Evolution({
  valeur: { actuel, precedent },
  format,
  surFonce = false,
}: PropsEvolution) {
  if (precedent === null)
    return (
      <p
        aria-hidden="true"
        className={cn("mt-2 text-sm", surFonce && "py-0.5")}
      >
        &nbsp;
      </p>
    );

  const ecart = actuel - precedent;
  const sens = ecart > 0 ? "hausse" : ecart < 0 ? "baisse" : "stable";
  const Icone =
    sens === "hausse" ? ArrowUp : sens === "baisse" ? ArrowDown : Minus;
  const signe = ecart > 0 ? "+" : "\u2212";
  const taille =
    format === "nombre"
      ? formaterNombre(Math.abs(ecart))
      : precedent > 0
        ? POURCENTAGE.format(Math.abs(ecart) / precedent)
        : null;
  const reference = formater(precedent, format);
  const phrase =
    sens === "stable"
      ? `Identique à la période précédente : ${reference}.`
      : `En ${sens}${taille ? ` de ${taille}` : ""} par rapport à la période précédente : ${reference}.`;

  return (
    <p
      className={cn(
        "mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm",
        surFonce ? "text-primary-foreground/75" : "text-muted-foreground",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex items-center gap-1 font-medium tabular-nums",
          surFonce &&
            "rounded-full bg-primary-foreground/10 px-2 py-0.5 text-primary-foreground",
          !surFonce && sens === "hausse" && "text-success",
          !surFonce && sens === "baisse" && "text-destructive",
        )}
      >
        <Icone className="size-4" />
        {sens === "stable" ? "Stable" : taille && `${signe}${taille}`}
      </span>
      <span aria-hidden="true">
        {sens === "stable"
          ? "comme la période précédente"
          : `contre ${reference}`}
      </span>
      <span className="sr-only">{phrase}</span>
    </p>
  );
}

type PropsIndicateur = { titre: string; valeur: Comparable; format: Format };

export function CarteIndicateur({ titre, valeur, format }: PropsIndicateur) {
  return (
    <div className={carte}>
      <h3 className="text-sm font-medium text-muted-foreground">{titre}</h3>
      <p className="mt-2 text-3xl font-semibold tabular-nums">
        {formater(valeur.actuel, format)}
      </p>
      <Evolution valeur={valeur} format={format} />
    </div>
  );
}

type PropsChiffreAffaires = {
  chiffreAffaires: Comparable;
  ventesCommandes: number;
  ventesDevis: number;
  remboursements: number;
  className?: string;
};

// Le chiffre principal de la page : le seul bloc bleu marine
export function CarteChiffreAffaires({
  chiffreAffaires,
  ventesCommandes,
  ventesDevis,
  remboursements,
  className,
}: PropsChiffreAffaires) {
  return (
    <div
      className={cn(
        "flex flex-col rounded-xl bg-primary p-6 text-primary-foreground shadow-sm @lg/accueil:p-8",
        className,
      )}
    >
      <h3 className="font-medium">Chiffre d&apos;affaires net</h3>
      <p className="mt-1 text-sm text-pretty text-primary-foreground/75">
        Clés brevetées : commandes et devis payés, remboursements déduits
      </p>
      <p className="mt-5 text-4xl font-semibold tracking-tight tabular-nums @lg/accueil:text-5xl">
        {formaterPrix(chiffreAffaires.actuel)}
      </p>
      <Evolution valeur={chiffreAffaires} format="montant" surFonce />
      <div className="mt-auto pt-8">
        <dl className="grid gap-3 border-t border-primary-foreground/15 pt-5 @lg/accueil:grid-cols-3 @lg/accueil:gap-4">
          <Detail terme="Commandes" valeur={formaterPrix(ventesCommandes)} />
          <Detail terme="Devis payés" valeur={formaterPrix(ventesDevis)} />
          <Detail
            terme="Remboursements"
            valeur={
              remboursements > 0
                ? `\u2212${formaterPrix(remboursements)}`
                : formaterPrix(0)
            }
          />
        </dl>
      </div>
    </div>
  );
}

function Detail({ terme, valeur }: { terme: string; valeur: string }) {
  return (
    // Étroit : une ligne « libellé … montant » ; large : trois colonnes
    <div className="flex items-baseline justify-between gap-4 @lg/accueil:block">
      <dt className="text-sm text-primary-foreground/75">{terme}</dt>
      <dd className="text-lg font-semibold tabular-nums @lg/accueil:mt-1">
        {valeur}
      </dd>
    </div>
  );
}

type PropsFord = {
  commandes: Comparable;
  facturation: Comparable;
  className?: string;
};

export function BlocFord({ commandes, facturation, className }: PropsFord) {
  return (
    <div className={cn(carte, "@lg/accueil:p-6", className)}>
      <div className="flex items-center gap-2">
        <h3 className="font-semibold">FORD</h3>
        <span className="rounded-md bg-secondary px-1.5 py-0.5 text-xs font-medium text-secondary-foreground">
          Pro
        </span>
      </div>
      <dl className="mt-4 grid gap-6 @md/accueil:grid-cols-2">
        <div>
          <dt className="text-sm font-medium text-muted-foreground">
            Commandes
          </dt>
          <dd>
            <p className="mt-2 text-3xl font-semibold tabular-nums">
              {formaterNombre(commandes.actuel)}
            </p>
            <Evolution valeur={commandes} format="nombre" />
          </dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-muted-foreground">
            Montant facturé
          </dt>
          <dd>
            <p className="mt-2 text-3xl font-semibold tabular-nums">
              {formaterPrix(facturation.actuel)}
            </p>
            <Evolution valeur={facturation} format="montant" />
          </dd>
        </div>
      </dl>
    </div>
  );
}
