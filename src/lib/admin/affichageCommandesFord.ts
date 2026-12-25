import {
  arrondir,
  normaliser,
  type LigneFacturee,
} from "@/lib/admin/affichageFacturesFord";

// Ce que la page des commandes FORD affiche (dates, articles, facturation),
// ses filtres et leur place dans l'adresse (?q=…&statut=a-facturer&annee=2026,
// ?commande=… pour le panneau). Toutes les commandes sont chargées : la
// recherche et les filtres se font dans le navigateur.

// Montants, mois et lignes de commande : les mêmes que sur la page des factures FORD
export {
  arrondir,
  duMois,
  formaterMontant,
  libellePeriode,
  lireLignes,
  majuscule,
  nomClient,
  normaliser,
  periodeDe,
  pluriel,
} from "@/lib/admin/affichageFacturesFord";

// Une ligne de commande : références Cleacode et Ford, quantité, prix unitaire
export type LigneCommande = LigneFacturee;

export type CommandeFordAdmin = {
  id: string;
  clientId: string;
  numeroClient: string;
  nomSociete?: string;
  // L'instant de la commande, et son mois à l'heure de Paris (« 2026-11 »)
  date: string;
  periode: string;
  total: number;
  lignes: LigneCommande[];
  // La facture qui la regroupe ; null tant qu'elle reste à facturer
  factureId: string | null;
};

// --- Dates, à l'heure de Paris ---

const PARTIES_JOUR = new Intl.DateTimeFormat("en-US", {
  timeZone: "Europe/Paris",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const JOUR_MOIS = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  timeZone: "Europe/Paris",
});
const HEURE = new Intl.DateTimeFormat("fr-FR", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Paris",
});
const DATE_COMPLETE = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Europe/Paris",
});

// Le jour (« 2026-11-26 ») d'un instant
export function jourDe(instant: string | number) {
  const parties = PARTIES_JOUR.formatToParts(new Date(instant));
  const partie = (type: Intl.DateTimeFormatPartTypes) =>
    parties.find((element) => element.type === type)?.value;
  return `${partie("year") ?? "0000"}-${partie("month") ?? "00"}-${partie("day") ?? "00"}`;
}

// « 2026-11-26 » → « 2026-11-25 »
function veille(jour: string) {
  const [annee = 0, mois = 1, quantieme = 1] = jour.split("-").map(Number);
  return new Date(Date.UTC(annee, mois - 1, quantieme - 1))
    .toISOString()
    .slice(0, 10);
}

export type Moment = {
  // « Aujourd'hui », « Hier » ou « 17 nov. »
  jour: string;
  // « 14:32 »
  heure: string;
  // Pour une phrase : « aujourd'hui à 14:32 », « le 17 nov. à 10:05 »
  phrase: string;
};

// La date d'une commande dans la liste, comptée depuis le jour où la page a
// été lue sur le serveur : le serveur et le navigateur écrivent la même
export function momentCommande(iso: string, aujourdhui: string): Moment | null {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  const heure = HEURE.format(date);
  const jour = jourDe(date.getTime());
  if (jour === aujourdhui)
    return { jour: "Aujourd'hui", heure, phrase: `aujourd'hui à ${heure}` };
  if (jour === veille(aujourdhui))
    return { jour: "Hier", heure, phrase: `hier à ${heure}` };
  const jourMois = JOUR_MOIS.format(date);
  return { jour: jourMois, heure, phrase: `le ${jourMois} à ${heure}` };
}

// « mardi 17 novembre 2026 à 10:05 »
export function dateComplete(iso: string) {
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? null
    : `${DATE_COMPLETE.format(date)} à ${HEURE.format(date)}`;
}

// --- Articles ---

// « FO-HU101 ×2, FO-FO21 » : les références, avec leur quantité quand il y en a plusieurs
export function resumeArticles(lignes: readonly LigneCommande[]) {
  return lignes
    .map((ligne) =>
      ligne.quantite === 1
        ? ligne.reference
        : `${ligne.reference}\u00a0×${ligne.quantite.toLocaleString("fr-FR")}`,
    )
    .join(", ");
}

export function nombreCles(lignes: readonly LigneCommande[]) {
  return lignes.reduce((somme, ligne) => somme + ligne.quantite, 0);
}

// La somme des lignes, au centime près
export function sommeLignes(lignes: readonly LigneCommande[]) {
  return arrondir(
    lignes.reduce(
      (somme, ligne) => somme + ligne.quantite * ligne.prixUnitaire,
      0,
    ),
  );
}

// --- Facturation ---

// Où en est la facturation d'une commande. Celles du mois en cours attendent
// la fin du mois ; celles d'un mois terminé peuvent être facturées.
export type EtapeFacturation = "facturee" | "fin-de-mois" | "a-facturer";

export function etapeFacturation(
  commande: Pick<CommandeFordAdmin, "factureId" | "periode">,
  aujourdhui: string,
): EtapeFacturation {
  if (commande.factureId !== null) return "facturee";
  return moisEnCours(commande.periode, aujourdhui)
    ? "fin-de-mois"
    : "a-facturer";
}

export function moisEnCours(periode: string, aujourdhui: string) {
  return periode >= aujourdhui.slice(0, 7);
}

// --- Filtres et adresse ---

export type Facturation = "a-facturer" | "facturees";

export type Filtres = {
  recherche: string;
  // null : toutes les commandes, facturées ou non
  facturation: Facturation | null;
  // « 2026 », ou null pour toutes les années
  annee: string | null;
};

// La commande ouverte dans le panneau
export type Cible = { id: string } | null;

export const AUCUN_FILTRE: Filtres = {
  recherche: "",
  facturation: null,
  annee: null,
};

type Parametres = { get(nom: string): string | null };

export function lireFiltres(parametres: Parametres): Filtres {
  const statut = parametres.get("statut");
  const annee = parametres.get("annee");
  return {
    recherche: parametres.get("q") ?? "",
    facturation:
      statut === "a-facturer" || statut === "facturees" ? statut : null,
    annee: annee && /^\d{4}$/.test(annee) ? annee : null,
  };
}

export function lireCible(parametres: Parametres): Cible {
  const id = parametres.get("commande")?.trim();
  return id ? { id } : null;
}

export function memeCible(a: Cible, b: Cible) {
  return a === null || b === null ? a === b : a.id === b.id;
}

export function adresseCommandes(
  chemin: string,
  filtres: Filtres,
  cible: Cible,
) {
  const parametres = new URLSearchParams();
  const recherche = filtres.recherche.trim();
  if (recherche) parametres.set("q", recherche);
  if (filtres.facturation) parametres.set("statut", filtres.facturation);
  if (filtres.annee) parametres.set("annee", filtres.annee);
  if (cible) parametres.set("commande", cible.id);
  const texteParametres = parametres.toString();
  return texteParametres ? `${chemin}?${texteParametres}` : chemin;
}

export function filtresActifs(filtres: Filtres) {
  return Boolean(
    filtres.recherche.trim() || filtres.facturation || filtres.annee,
  );
}

// --- Recherche et regroupement par mois ---

export type CommandeIndexee = { commande: CommandeFordAdmin; texte: string };

// Le numéro client, la raison sociale et les références commandées, aussi
// sans leurs tirets : « fohu101 » trouve « FO-HU101 »
export function indexer(
  commandes: readonly CommandeFordAdmin[],
): CommandeIndexee[] {
  return commandes.map((commande) => {
    const references = commande.lignes.flatMap((ligne) =>
      [ligne.reference, ...ligne.referencesFord].map(normaliser),
    );
    const compactes = references.map((reference) =>
      reference.replace(/[^a-z0-9]/g, ""),
    );
    return {
      commande,
      texte: [
        normaliser(`${commande.numeroClient} ${commande.nomSociete ?? ""}`),
        ...references,
        ...compactes,
      ].join(" "),
    };
  });
}

// Chaque mot cherché doit apparaître dans le client ou les références
export function filtrer(index: readonly CommandeIndexee[], filtres: Filtres) {
  const mots = normaliser(filtres.recherche).split(" ").filter(Boolean);
  return index
    .filter(({ commande, texte }) => {
      if (filtres.annee && !commande.periode.startsWith(`${filtres.annee}-`))
        return false;
      if (filtres.facturation === "a-facturer" && commande.factureId !== null)
        return false;
      if (filtres.facturation === "facturees" && commande.factureId === null)
        return false;
      return mots.every((mot) => texte.includes(mot));
    })
    .map(({ commande }) => commande);
}

export type MoisCommandes = {
  periode: string;
  commandes: CommandeFordAdmin[];
  total: number;
  // Les commandes du mois qui n'ont pas encore de facture
  aFacturer: number;
};

// Du mois le plus récent au plus ancien ; dans un mois, de la commande la
// plus récente à la plus ancienne
export function regrouperParMois(
  commandes: readonly CommandeFordAdmin[],
): MoisCommandes[] {
  const parMois = new Map<string, CommandeFordAdmin[]>();
  for (const commande of commandes) {
    const duMois = parMois.get(commande.periode);
    if (duMois) duMois.push(commande);
    else parMois.set(commande.periode, [commande]);
  }
  return [...parMois]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([periode, duMois]) => ({
      periode,
      commandes: duMois.sort((a, b) => Date.parse(b.date) - Date.parse(a.date)),
      total: arrondir(
        duMois.reduce((somme, commande) => somme + commande.total, 0),
      ),
      aFacturer: duMois.filter((commande) => commande.factureId === null)
        .length,
    }));
}

// Combien de mois montrer : des mois entiers, jusqu'à atteindre au moins
// `seuil` commandes (le mois le plus récent est toujours montré en entier)
export function moisAMontrer(mois: readonly MoisCommandes[], seuil: number) {
  let commandes = 0;
  let nombre = 0;
  while (nombre < mois.length && commandes < seuil) {
    commandes += mois[nombre]?.commandes.length ?? 0;
    nombre += 1;
  }
  return nombre;
}

export function anneesDe(commandes: readonly CommandeFordAdmin[]) {
  return [
    ...new Set(commandes.map((commande) => commande.periode.slice(0, 4))),
  ].sort((a, b) => b.localeCompare(a));
}
