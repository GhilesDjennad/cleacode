import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Inbox,
  KeyRound,
  ReceiptEuro,
  SearchX,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import {
  IndicateurOuverture,
  LienListe,
} from "@/components/admin/demandes-devis/NavigationDemandes";
import { StatutDemande } from "@/components/admin/demandes-devis/StatutDemande";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  ONGLETS,
  TAILLE_PAGE,
  adresseDemandes,
  dateComplete,
  depuis,
  estFileDeTravail,
  formaterMontant,
  pluriel,
  quand,
  type DemandeAdmin,
  type FiltresDemandes,
  type Onglet,
} from "@/lib/admin/affichageDemandes";
import type { ListeDemandes as Liste } from "@/lib/admin/demandesDevis";
import { cn } from "@/lib/utils";

type Props = { liste: Liste; filtres: FiltresDemandes; maintenant: number };

// Le tableau quand la page est assez large (barre latérale comprise), des
// cartes sinon. Chaque ligne s'ouvre d'un clic n'importe où, au clavier ou
// dans un autre onglet : c'est un vrai lien, étiré sur toute la ligne.
export function ListeDemandes({ liste, filtres, maintenant }: Props) {
  if (liste.demandes.length === 0)
    return <ListeVide liste={liste} filtres={filtres} />;

  const adresse = (demande: DemandeAdmin) =>
    adresseDemandes({ ...filtres, demande: demande.id });
  return (
    <>
      <Tableau
        demandes={liste.demandes}
        adresse={adresse}
        legende={legende(liste, filtres)}
        maintenant={maintenant}
      />
      <Cartes
        demandes={liste.demandes}
        adresse={adresse}
        maintenant={maintenant}
      />
      <Pagination liste={liste} filtres={filtres} />
    </>
  );
}

// « 3 demandes · la plus ancienne en haut », annoncé quand la liste change
export function ResumeListe({
  liste,
  filtres,
}: {
  liste: Liste;
  filtres: FiltresDemandes;
}) {
  return (
    <p role="status" className="text-sm text-muted-foreground">
      {liste.total === 0 ? "Aucune demande" : pluriel(liste.total, "demande")}
      {filtres.recherche ? <> pour «&nbsp;{filtres.recherche}&nbsp;»</> : null}
      {liste.total > 1 ? ` · ${ordre(filtres.onglet)}` : null}
    </p>
  );
}

function ordre(onglet: Onglet) {
  return estFileDeTravail(onglet)
    ? "la plus ancienne en haut"
    : "la plus récente en haut";
}

function legende(liste: Liste, filtres: FiltresDemandes) {
  const onglet =
    ONGLETS.find((element) => element.code === filtres.onglet)?.libelle ?? "";
  const page = liste.pages > 1 ? `, page ${liste.page} sur ${liste.pages}` : "";
  return `${onglet} – ${ordre(filtres.onglet)}${page}`;
}

type PropsVue = {
  demandes: DemandeAdmin[];
  adresse: (demande: DemandeAdmin) => string;
  maintenant: number;
};

function Tableau({
  demandes,
  adresse,
  legende,
  maintenant,
}: PropsVue & { legende: string }) {
  return (
    // overflow-hidden : coupe le lien étiré au bord du tableau
    <div className="hidden overflow-hidden rounded-xl border bg-card shadow-xs @4xl/demandes:block">
      <table className="w-full table-fixed text-sm">
        <caption className="sr-only">{legende}</caption>
        <EnTeteTableau />
        <tbody>
          {demandes.map((demande) => (
            <tr
              key={demande.id}
              className="group border-b align-top transition-colors last:border-0 hover:bg-muted/40 has-[a:focus-visible]:bg-muted/40 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:-outline-offset-2 has-[a:focus-visible]:outline-ring"
            >
              {/* La cellule sert d'appui au lien étiré : position relative sur une
                  rangée de tableau n'est respectée que par les navigateurs récents */}
              <td className="relative py-3 pr-3 pl-4">
                <LienDemande
                  demande={demande}
                  href={adresse(demande)}
                  className="after:absolute after:inset-y-0 after:left-0 after:w-screen"
                />
                <p className="truncate text-muted-foreground">
                  {demande.email}
                </p>
              </td>
              <td className="px-3 py-3 text-muted-foreground">
                <Quand date={demande.createdAt} maintenant={maintenant} />
              </td>
              <td className="px-3 py-3 text-right">
                <Devis demande={demande} maintenant={maintenant} />
              </td>
              <td className="px-3 py-3">
                <StatutDemande statut={demande.statut} />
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
        <th scope="col" className="py-3 pr-3 pl-4 font-medium">
          Client
        </th>
        <th scope="col" className="w-40 px-3 py-3 font-medium">
          Reçue
        </th>
        <th scope="col" className="w-52 px-3 py-3 text-right font-medium">
          Devis
        </th>
        <th scope="col" className="w-40 px-3 py-3 font-medium">
          Statut
        </th>
        <th scope="col" className="w-10">
          <span className="sr-only">Ouvrir</span>
        </th>
      </tr>
    </thead>
  );
}

function Cartes({ demandes, adresse, maintenant }: PropsVue) {
  return (
    <ul className="flex flex-col gap-3 @4xl/demandes:hidden">
      {demandes.map((demande) => (
        <li
          key={demande.id}
          className="relative rounded-xl border bg-card p-4 shadow-xs transition-colors hover:bg-muted/40 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ring"
        >
          <div className="flex items-start justify-between gap-3">
            <LienDemande
              demande={demande}
              href={adresse(demande)}
              className="min-w-0 after:absolute after:inset-0 after:rounded-xl"
            />
            <StatutDemande statut={demande.statut} />
          </div>
          <p className="mt-1 truncate text-sm text-muted-foreground">
            {demande.email}
          </p>
          <div className="mt-3 flex items-end justify-between gap-3 text-sm">
            <span className="text-muted-foreground">
              Reçue{" "}
              <Quand date={demande.createdAt} maintenant={maintenant} phrase />
            </span>
            {/* Pas encore chiffrée : le statut le dit déjà */}
            {demande.montantDevis !== null ? (
              <div className="text-right">
                <Devis demande={demande} maintenant={maintenant} />
              </div>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  );
}

function LienDemande({
  demande,
  href,
  className,
}: {
  demande: DemandeAdmin;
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
      <span className="sr-only">Demande de </span>
      {demande.prenom} {demande.nom}
      <IndicateurOuverture />
    </Link>
  );
}

// « Il y a 3 jours » en tête de colonne, « reçue il y a 3 jours » dans une phrase
function Quand({
  date,
  maintenant,
  phrase = false,
}: {
  date: string;
  maintenant: number;
  phrase?: boolean;
}) {
  return (
    <time dateTime={date} title={dateComplete(date)}>
      {phrase ? depuis(date, maintenant) : quand(date, maintenant)}
    </time>
  );
}

// Le montant du devis, et ce qui le suit : son envoi, tant que le client n'a
// pas payé, puis ce qui a été remboursé
function Devis({
  demande,
  maintenant,
}: {
  demande: DemandeAdmin;
  maintenant: number;
}) {
  if (demande.montantDevis === null) {
    return (
      <p className="text-muted-foreground">
        <span aria-hidden="true">—</span>
        <span className="sr-only">Pas encore chiffré</span>
      </p>
    );
  }
  return (
    <div className="tabular-nums">
      <p
        className={cn(
          "font-medium",
          demande.statut === "refusee" && "text-muted-foreground",
        )}
      >
        {formaterMontant(demande.montantDevis)}
      </p>
      {demande.statut === "devis_envoye" && demande.devisEnvoyeAt ? (
        <p className="text-xs text-muted-foreground">
          Envoyé{" "}
          <Quand date={demande.devisEnvoyeAt} maintenant={maintenant} phrase />
        </p>
      ) : null}
      {demande.montantRembourse > 0 ? (
        <p className="text-xs text-muted-foreground">
          {formaterMontant(demande.montantRembourse)} remboursés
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
  filtres: FiltresDemandes;
}) {
  if (liste.pages <= 1) return null;
  const premiere = (liste.page - 1) * TAILLE_PAGE + 1;
  const derniere = Math.min(liste.page * TAILLE_PAGE, liste.total);
  const vers = (page: number) => ({ ...filtres, page, demande: null });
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
  cible: Partial<FiltresDemandes> | null;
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

// « Aucune demande prête ne correspond… » : le qualificatif de chaque onglet
const QUALIFICATIFS: Record<Onglet, string> = {
  "a-chiffrer": "à chiffrer",
  "a-preparer": "à préparer",
  envoyes: "en attente de paiement",
  pretes: "prête",
  refusees: "refusée",
  remboursees: "remboursée",
  toutes: "",
};

const VIDES: Record<
  Onglet,
  { icone: LucideIcon; titre: string; texte: string }
> = {
  "a-chiffrer": {
    icone: ReceiptEuro,
    titre: "Rien à chiffrer",
    texte:
      "Les nouvelles demandes arriveront ici avec leurs photos, la plus ancienne en haut.",
  },
  "a-preparer": {
    icone: KeyRound,
    titre: "Rien à préparer",
    texte:
      "Quand un client paie son devis, sa demande arrive ici, la plus ancienne en haut.",
  },
  envoyes: {
    icone: Inbox,
    titre: "Aucun devis en attente",
    texte: "Un devis envoyé attend ici que le client le paie ou le refuse.",
  },
  pretes: {
    icone: Inbox,
    titre: "Aucune clé prête",
    texte:
      "Une demande marquée comme prête attend ici que le client vienne chercher sa clé.",
  },
  refusees: {
    icone: Inbox,
    titre: "Aucun devis refusé",
    texte:
      "Les devis refusés, ou restés sans paiement trop longtemps, sont rangés ici.",
  },
  remboursees: {
    icone: Inbox,
    titre: "Aucune demande remboursée",
    texte: "Les demandes remboursées en totalité sont rangées ici.",
  },
  toutes: {
    icone: Inbox,
    titre: "Aucune demande pour l'instant",
    texte:
      "Les demandes envoyées depuis le formulaire de devis du site apparaîtront ici.",
  },
};

// Une file vide renvoie vers l'autre file de travail, si elle attend quelque chose
const AUTRE_FILE: Partial<
  Record<Onglet, { onglet: Onglet; texte: (nombre: number) => string }>
> = {
  "a-chiffrer": {
    onglet: "a-preparer",
    texte: (nombre) =>
      nombre > 1
        ? `${nombre} demandes payées attendent leur clé`
        : "1 demande payée attend sa clé",
  },
  "a-preparer": {
    onglet: "a-chiffrer",
    texte: (nombre) =>
      nombre > 1
        ? `${nombre} demandes attendent leur devis`
        : "1 demande attend son devis",
  },
};

function ListeVide({
  liste,
  filtres,
}: {
  liste: Liste;
  filtres: FiltresDemandes;
}) {
  if (!filtres.recherche) {
    const { icone, titre, texte } = VIDES[filtres.onglet];
    const autre = AUTRE_FILE[filtres.onglet];
    const enAttente = autre ? liste.compteurs[autre.onglet] : 0;
    return (
      <EtatVide icone={icone} titre={titre}>
        <p>{texte}</p>
        {autre && enAttente > 0 ? (
          <LienListe
            cible={{ onglet: autre.onglet }}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "mt-4",
            )}
          >
            {autre.texte(enAttente)}
            <ChevronRight aria-hidden="true" />
          </LienListe>
        ) : null}
      </EtatVide>
    );
  }

  // La recherche trouve peut-être des demandes dans les autres statuts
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
          Aucune demande{qualificatif ? ` ${qualificatif}` : ""} ne correspond à
          «&nbsp;{filtres.recherche}&nbsp;»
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
