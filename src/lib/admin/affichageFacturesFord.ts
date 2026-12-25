import type { FactureFord } from "@/lib/types/commande-ford";

// Ce que la page des factures FORD affiche (montants, mois, dates), ses
// filtres et leur place dans l'adresse (?q=…&annee=2026, ?facture=… pour le
// panneau). Toutes les factures sont chargées : le tri se fait dans le
// navigateur.

// --- Formats ---

const EUROS = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
});

export function formaterMontant(montant: number) {
  return EUROS.format(montant);
}

// Les sommes d'euros, au centime près
export function arrondir(montant: number) {
  return Math.round(montant * 100) / 100;
}

const MOIS_ANNEE = new Intl.DateTimeFormat("fr-FR", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

// « 2026-11 » → « novembre 2026 »
export function libellePeriode(periode: string) {
  const [annee = 0, mois = 0] = periode.split("-").map(Number);
  if (
    !Number.isInteger(annee) ||
    !Number.isInteger(mois) ||
    mois < 1 ||
    mois > 12
  )
    return periode;
  return MOIS_ANNEE.format(new Date(Date.UTC(annee, mois - 1, 1)));
}

// « de novembre 2026 », « d'octobre 2026 »
export function duMois(periode: string) {
  const libelle = libellePeriode(periode);
  return /^[aeiouyàâéèêh]/i.test(libelle) ? `d'${libelle}` : `de ${libelle}`;
}

export function majuscule(texte: string) {
  return texte.charAt(0).toLocaleUpperCase("fr-FR") + texte.slice(1);
}

// Dates à l'heure de Paris : le serveur et le navigateur écrivent la même
const DATE_LONGUE = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Europe/Paris",
});
const DATE_COURTE = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Europe/Paris",
});

export function dateLongue(iso: string) {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : DATE_LONGUE.format(date);
}

export function dateCourte(iso: string) {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : DATE_COURTE.format(date);
}

const PARTIES_MOIS = new Intl.DateTimeFormat("en-US", {
  timeZone: "Europe/Paris",
  year: "numeric",
  month: "2-digit",
});

// Le mois (« 2026-11 ») d'un instant, à l'heure de Paris
export function periodeDe(instant: string | number) {
  const parties = PARTIES_MOIS.formatToParts(new Date(instant));
  const annee =
    parties.find((partie) => partie.type === "year")?.value ?? "0000";
  const mois = parties.find((partie) => partie.type === "month")?.value ?? "00";
  return `${annee}-${mois}`;
}

export function nomClient(
  facture: Pick<FactureFord, "nomSociete" | "numeroClient">,
) {
  return facture.nomSociete?.trim() || `Client ${facture.numeroClient}`;
}

export function pluriel(
  nombre: number,
  singulier: string,
  plurielForme = `${singulier}s`,
) {
  return `${nombre.toLocaleString("fr-FR")} ${nombre > 1 ? plurielForme : singulier}`;
}

// Le message d'échec d'une server action, s'il y en a un
export function messageEchec(resultat: { success: boolean }, defaut: string) {
  return "message" in resultat &&
    typeof resultat.message === "string" &&
    resultat.message.trim()
    ? resultat.message
    : defaut;
}

// --- Données ---

// Un mois qui a des commandes sans facture
export type MoisAFacturer = {
  periode: string;
  commandes: number;
  clients: number;
  montant: number;
  // Le mois n'est pas terminé : d'autres commandes peuvent encore arriver
  enCours: boolean;
};

export type LigneFacturee = {
  reference: string;
  referencesFord: string[];
  quantite: number;
  prixUnitaire: number;
};

export type CommandeFacturee = {
  id: string;
  date: string;
  total: number;
  lignes: LigneFacturee[];
};

// Les lignes d'une commande (colonne JSON), lues prudemment : une ligne
// incomplète est ignorée, un nombre écrit en texte est converti
export function lireLignes(valeur: unknown): LigneFacturee[] {
  if (!Array.isArray(valeur)) return [];
  return valeur.flatMap((element: unknown) => {
    if (!estObjet(element)) return [];
    const reference =
      texte(element.referenceCleacode) ?? texte(element.reference);
    const referencesFord = Array.isArray(element.referencesFord)
      ? element.referencesFord.flatMap((valeur) => texte(valeur) ?? [])
      : [];
    const quantite = nombre(element.quantite);
    const prixUnitaire = nombre(element.prix);
    return reference !== null && quantite !== null && prixUnitaire !== null
      ? [{ reference, referencesFord, quantite, prixUnitaire }]
      : [];
  });
}

function estObjet(valeur: unknown): valeur is Record<string, unknown> {
  return typeof valeur === "object" && valeur !== null;
}

function texte(valeur: unknown) {
  return typeof valeur === "string" && valeur.trim() ? valeur.trim() : null;
}

function nombre(valeur: unknown) {
  const converti =
    typeof valeur === "string" ? Number(valeur.replace(",", ".")) : valeur;
  return typeof converti === "number" && Number.isFinite(converti)
    ? converti
    : null;
}

// --- Filtres et adresse ---

export type Filtres = {
  recherche: string;
  // « 2026 », ou null pour toutes les années
  annee: string | null;
};

// La facture ouverte dans le panneau
export type Cible = { id: string } | null;

export const AUCUN_FILTRE: Filtres = { recherche: "", annee: null };

type Parametres = { get(nom: string): string | null };

export function lireFiltres(parametres: Parametres): Filtres {
  const annee = parametres.get("annee");
  return {
    recherche: parametres.get("q") ?? "",
    annee: annee && /^\d{4}$/.test(annee) ? annee : null,
  };
}

// ?facture=…, ou l'ancien ?factureId=… (liens venus d'autres pages)
export function lireCible(parametres: Parametres): Cible {
  const id =
    parametres.get("facture")?.trim() || parametres.get("factureId")?.trim();
  return id ? { id } : null;
}

export function ancienLien(parametres: Parametres) {
  return parametres.get("factureId") !== null;
}

export function memeCible(a: Cible, b: Cible) {
  return a === null || b === null ? a === b : a.id === b.id;
}

export function adresseFactures(
  chemin: string,
  filtres: Filtres,
  cible: Cible,
) {
  const parametres = new URLSearchParams();
  const recherche = filtres.recherche.trim();
  if (recherche) parametres.set("q", recherche);
  if (filtres.annee) parametres.set("annee", filtres.annee);
  if (cible) parametres.set("facture", cible.id);
  const texteParametres = parametres.toString();
  return texteParametres ? `${chemin}?${texteParametres}` : chemin;
}

export function filtresActifs(filtres: Filtres) {
  return Boolean(filtres.recherche.trim() || filtres.annee);
}

// --- Recherche et regroupement par mois ---

// Minuscules, sans accents ni espaces superflus : « Éclair » = « eclair »
export function normaliser(valeur: string) {
  return valeur
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export type FactureIndexee = { facture: FactureFord; texte: string };

export function indexer(factures: readonly FactureFord[]): FactureIndexee[] {
  return factures.map((facture) => ({
    facture,
    texte: normaliser(`${facture.numeroClient} ${facture.nomSociete ?? ""}`),
  }));
}

// Chaque mot cherché doit apparaître dans le numéro ou la raison sociale
export function filtrer(index: readonly FactureIndexee[], filtres: Filtres) {
  const mots = normaliser(filtres.recherche).split(" ").filter(Boolean);
  return index
    .filter(({ facture, texte: contenu }) => {
      if (filtres.annee && !facture.periode.startsWith(`${filtres.annee}-`))
        return false;
      return mots.every((mot) => contenu.includes(mot));
    })
    .map(({ facture }) => facture);
}

export type MoisFacture = {
  periode: string;
  factures: FactureFord[];
  total: number;
};

const ORDRE = new Intl.Collator("fr", { sensitivity: "base", numeric: true });

// Du mois le plus récent au plus ancien ; dans un mois, par client
export function regrouperParMois(
  factures: readonly FactureFord[],
): MoisFacture[] {
  const parMois = new Map<string, FactureFord[]>();
  for (const facture of factures) {
    parMois.set(facture.periode, [
      ...(parMois.get(facture.periode) ?? []),
      facture,
    ]);
  }
  return [...parMois]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([periode, duMoisListe]) => ({
      periode,
      factures: [...duMoisListe].sort(
        (a, b) =>
          ORDRE.compare(nomClient(a), nomClient(b)) ||
          ORDRE.compare(a.numeroClient, b.numeroClient),
      ),
      total: arrondir(
        duMoisListe.reduce((somme, facture) => somme + facture.montantTotal, 0),
      ),
    }));
}

export function anneesDe(factures: readonly FactureFord[]) {
  return [
    ...new Set(factures.map((facture) => facture.periode.slice(0, 4))),
  ].sort((a, b) => b.localeCompare(a));
}
