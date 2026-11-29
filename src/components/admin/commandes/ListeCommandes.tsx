import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Inbox,
  PackageCheck,
  SearchX,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import {
  IndicateurOuverture,
  LienListe,
} from "@/components/admin/commandes/NavigationCommandes";
import { StatutCommande } from "@/components/admin/commandes/StatutCommande";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  ONGLETS,
  TAILLE_PAGE,
  adresseCommandes,
  dateComplete,
  formaterMontant,
  pluriel,
  quand,
  type FiltresCommandes,
  type Onglet,
} from "@/lib/admin/affichageCommandes";
import type { ListeCommandes as Liste } from "@/lib/admin/commandes";
import type { Commande } from "@/lib/types/commande";
import { cn } from "@/lib/utils";

type Props = { liste: Liste; filtres: FiltresCommandes; maintenant: number };

// Le tableau quand la page est assez large (barre latérale comprise), des
// cartes sinon. Chaque ligne s'ouvre d'un clic n'importe où, au clavier ou
// dans un autre onglet : c'est un vrai lien, étiré sur toute la ligne.
export function ListeCommandes({ liste, filtres, maintenant }: Props) {
  if (liste.commandes.length === 0)
    return <ListeVide liste={liste} filtres={filtres} />;

  const adresse = (commande: Commande) =>
    adresseCommandes({ ...filtres, commande: commande.id });
  return (
    <>
      <Tableau
        commandes={liste.commandes}
        adresse={adresse}
        legende={legende(liste, filtres)}
        maintenant={maintenant}
      />
      <Cartes
        commandes={liste.commandes}
        adresse={adresse}
        maintenant={maintenant}
      />
      <Pagination liste={liste} filtres={filtres} />
    </>
  );
}

// « 12 commandes · la plus ancienne en haut », annoncé quand la liste change
export function ResumeListe({
  liste,
  filtres,
}: {
  liste: Liste;
  filtres: FiltresCommandes;
}) {
  return (
    <p role="status" className="text-sm text-muted-foreground">
      {liste.total === 0 ? "Aucune commande" : pluriel(liste.total, "commande")}
      {filtres.recherche ? <> pour «&nbsp;{filtres.recherche}&nbsp;»</> : null}
      {liste.total > 1 ? ` · ${ordre(filtres.onglet)}` : null}
    </p>
  );
}

function ordre(onglet: Onglet) {
  return onglet === "a-preparer"
    ? "la plus ancienne en haut"
    : "la plus récente en haut";
}

function legende(liste: Liste, filtres: FiltresCommandes) {
  const onglet =
    ONGLETS.find((element) => element.code === filtres.onglet)?.libelle ?? "";
  const page = liste.pages > 1 ? `, page ${liste.page} sur ${liste.pages}` : "";
  return `${onglet} – ${ordre(filtres.onglet)}${page}`;
}

type PropsVue = {
  commandes: Commande[];
  adresse: (commande: Commande) => string;
  maintenant: number;
};

function Tableau({
  commandes,
  adresse,
  legende,
  maintenant,
}: PropsVue & { legende: string }) {
  return (
    // overflow-hidden : coupe le lien étiré au bord du tableau
    <div className="hidden overflow-hidden rounded-xl border bg-card shadow-xs @4xl/commandes:block">
      <table className="w-full table-fixed text-sm">
        <caption className="sr-only">{legende}</caption>
        <EnTeteTableau />
        <tbody>
          {commandes.map((commande) => (
            <tr
              key={commande.id}
              className="group border-b align-top transition-colors last:border-0 hover:bg-muted/40 has-[a:focus-visible]:bg-muted/40 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:-outline-offset-2 has-[a:focus-visible]:outline-ring"
            >
              {/* La cellule sert d'appui au lien étiré : position relative sur une
                  rangée de tableau n'est respectée que par les navigateurs récents */}
              <td className="relative py-3 pr-3 pl-4">
                <LienCommande
                  commande={commande}
                  href={adresse(commande)}
                  className="after:absolute after:inset-y-0 after:left-0 after:w-screen"
                />
                <p className="truncate text-muted-foreground">
                  {commande.email}
                </p>
              </td>
              <td className="px-3 py-3">
                <Articles commande={commande} />
              </td>
              <td className="px-3 py-3 text-muted-foreground">
                <Quand date={commande.createdAt} maintenant={maintenant} />
              </td>
              <td className="px-3 py-3 text-right">
                <Montant commande={commande} />
              </td>
              <td className="px-3 py-3">
                <StatutCommande statut={commande.statut} />
              </td>
              <td className="py-3 pr-4 text-muted-foreground">
                <ChevronRight
                  className="size-4 transition-transform motion-safe:group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Partagé avec loading.tsx : le squelette garde exactement les mêmes colonnes
export function EnTeteTableau() {
  return (
    <thead className="border-b bg-muted/50 text-left text-xs text-muted-foreground">
      <tr>
        <th scope="col" className="w-1/4 py-3 pr-3 pl-4 font-medium">
          Client
        </th>
        <th scope="col" className="px-3 py-3 font-medium">
          Articles
        </th>
        <th scope="col" className="w-36 px-3 py-3 font-medium">
          Commandée
        </th>
        <th scope="col" className="w-40 px-3 py-3 text-right font-medium">
          Montant
        </th>
        <th scope="col" className="w-36 px-3 py-3 font-medium">
          Statut
        </th>
        <th scope="col" className="w-10">
          <span className="sr-only">Ouvrir</span>
        </th>
      </tr>
    </thead>
  );
}

function Cartes({ commandes, adresse, maintenant }: PropsVue) {
  return (
    <ul className="flex flex-col gap-3 @4xl/commandes:hidden">
      {commandes.map((commande) => (
        <li
          key={commande.id}
          className="relative rounded-xl border bg-card p-4 shadow-xs transition-colors hover:bg-muted/40 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ring"
        >
          <div className="flex items-start justify-between gap-3">
            <LienCommande
              commande={commande}
              href={adresse(commande)}
              className="min-w-0 after:absolute after:inset-0 after:rounded-xl"
            />
            <StatutCommande statut={commande.statut} />
          </div>
          <div className="mt-1 text-sm">
            <Articles commande={commande} />
          </div>
          <div className="mt-3 flex items-end justify-between gap-3 text-sm">
            <span className="text-muted-foreground">
              <Quand date={commande.createdAt} maintenant={maintenant} />
            </span>
            <Montant commande={commande} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function LienCommande({
  commande,
  href,
  className,
}: {
  commande: Commande;
  href: string;
  className: string;
}) {
  return (
    // Le panneau s'ouvre sans faire remonter la page ; le contour de focus est
    // porté par la ligne ou la carte entière
    <Link
      href={href}
      scroll={false}
      className={cn("font-medium outline-none", className)}
    >
      <span className="sr-only">Commande de </span>
      {commande.prenom} {commande.nom}
      <IndicateurOuverture />
    </Link>
  );
}

function Articles({ commande }: { commande: Commande }) {
  const [premiere, ...autres] = commande.lignes;
  if (!premiere) return <p className="text-muted-foreground">Aucun article</p>;
  return (
    <>
      <p className="truncate">
        {premiere.libelle}
        {premiere.quantite > 1 ? (
          <span className="text-muted-foreground"> × {premiere.quantite}</span>
        ) : null}
      </p>
      {autres.length > 0 ? (
        <p className="text-muted-foreground">
          + {pluriel(autres.length, "autre article", "autres articles")}
        </p>
      ) : null}
    </>
  );
}

function Quand({ date, maintenant }: { date: string; maintenant: number }) {
  return (
    <time dateTime={date} title={dateComplete(date)}>
      {quand(date, maintenant)}
    </time>
  );
}

function Montant({ commande }: { commande: Commande }) {
  return (
    <div className="tabular-nums">
      <p className="font-medium">{formaterMontant(commande.total)}</p>
      {commande.montantRembourse > 0 ? (
        <p className="text-xs text-muted-foreground">
          {formaterMontant(commande.montantRembourse)} remboursés
        </p>
      ) : null}
    </div>
  );
}

function Pagination({
  liste,
  filtres,
}: {
  liste: Liste;
  filtres: FiltresCommandes;
}) {
  if (liste.pages <= 1) return null;
  const premiere = (liste.page - 1) * TAILLE_PAGE + 1;
  const derniere = Math.min(liste.page * TAILLE_PAGE, liste.total);
  const vers = (page: number) => ({ ...filtres, page, commande: null });
  return (
    <nav
      aria-label="Pages de la liste"
      className="mt-4 flex flex-wrap items-center justify-between gap-3"
    >
      <p className="text-sm text-muted-foreground tabular-nums">
        {premiere}–{derniere} sur {liste.total}
      </p>
      <div className="flex items-center gap-2">
        <BoutonPage
          cible={liste.page > 1 ? vers(liste.page - 1) : null}
          sens="precedente"
        />
        <span className="px-1 text-sm tabular-nums">
          Page {liste.page} sur {liste.pages}
        </span>
        <BoutonPage
          cible={liste.page < liste.pages ? vers(liste.page + 1) : null}
          sens="suivante"
        />
      </div>
    </nav>
  );
}

type PropsBoutonPage = {
  cible: Partial<FiltresCommandes> | null;
  sens: "precedente" | "suivante";
};

function BoutonPage({ cible, sens }: PropsBoutonPage) {
  const contenu =
    sens === "precedente" ? (
      <>
        <ChevronLeft aria-hidden="true" />
        Précédente
      </>
    ) : (
      <>
        Suivante
        <ChevronRight aria-hidden="true" />
      </>
    );
  // Première ou dernière page : le bouton reste, inactif, pour que la barre
  // ne bouge pas
  if (!cible) {
    return (
      <Button variant="outline" size="sm" disabled>
        {contenu}
      </Button>
    );
  }
  return (
    <LienListe
      cible={cible}
      defiler
      rel={sens === "precedente" ? "prev" : "next"}
      className={buttonVariants({ variant: "outline", size: "sm" })}
    >
      {contenu}
    </LienListe>
  );
}

// « Aucune commande prête ne correspond… » : le qualificatif de chaque onglet
const QUALIFICATIFS: Record<Onglet, string> = {
  "a-preparer": "à préparer",
  pretes: "prête",
  remboursees: "remboursée",
  "non-payees": "non payée",
  toutes: "",
};

const VIDES: Record<
  Onglet,
  { icone: LucideIcon; titre: string; texte: string }
> = {
  "a-preparer": {
    icone: PackageCheck,
    titre: "Rien à préparer",
    texte:
      "Les nouvelles commandes payées arriveront ici, la plus ancienne en haut.",
  },
  pretes: {
    icone: Inbox,
    titre: "Aucune commande prête",
    texte:
      "Une commande marquée comme prête attend ici que le client vienne la chercher.",
  },
  remboursees: {
    icone: Inbox,
    titre: "Aucune commande remboursée",
    texte: "Les commandes remboursées en totalité sont rangées ici.",
  },
  "non-payees": {
    icone: Inbox,
    titre: "Aucune commande non payée",
    texte:
      "Une commande reste ici tant que le client n'a pas terminé son paiement.",
  },
  toutes: {
    icone: Inbox,
    titre: "Aucune commande pour l'instant",
    texte: "Les commandes passées sur le site apparaîtront ici.",
  },
};

function ListeVide({
  liste,
  filtres,
}: {
  liste: Liste;
  filtres: FiltresCommandes;
}) {
  if (!filtres.recherche) {
    const { icone, titre, texte } = VIDES[filtres.onglet];
    return (
      <EtatVide icone={icone} titre={titre}>
        <p>{texte}</p>
      </EtatVide>
    );
  }

  // La recherche trouve peut-être des commandes dans les autres statuts
  const ailleurs = ONGLETS.filter(
    ({ code }) =>
      code !== filtres.onglet && code !== "toutes" && liste.compteurs[code] > 0,
  );
  const qualificatif = QUALIFICATIFS[filtres.onglet];
  return (
    <EtatVide
      icone={SearchX}
      titre={
        <>
          Aucune commande{qualificatif ? ` ${qualificatif}` : ""} ne correspond
          à «&nbsp;{filtres.recherche}&nbsp;»
        </>
      }
    >
      {ailleurs.length > 0 ? (
        <p>
          Elle est peut-être dans un autre onglet&nbsp;:{" "}
          {ailleurs.map(({ code, libelle }, index) => (
            <span key={code}>
              {index > 0 ? ", " : null}
              <LienListe
                cible={{ onglet: code, recherche: filtres.recherche }}
                className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
              >
                {libelle} ({liste.compteurs[code]})
              </LienListe>
            </span>
          ))}
          .
        </p>
      ) : (
        <p>
          Vérifiez l&apos;orthographe, ou cherchez une partie du nom, de
          l&apos;e-mail ou du téléphone.
        </p>
      )}
      <LienListe
        cible={{ onglet: filtres.onglet }}
        className={cn(
          buttonVariants({ variant: "outline", size: "sm" }),
          "mt-4",
        )}
      >
        Effacer la recherche
      </LienListe>
    </EtatVide>
  );
}

function EtatVide({
  icone: Icone,
  titre,
  children,
}: {
  icone: LucideIcon;
  titre: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed bg-card px-6 py-12 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-muted">
        <Icone className="size-5 text-muted-foreground" aria-hidden="true" />
      </span>
      <h2 className="mt-4 font-semibold text-balance">{titre}</h2>
      <div className="mt-1 flex max-w-md flex-col items-center text-sm text-pretty text-muted-foreground">
        {children}
      </div>
    </div>
  );
}
