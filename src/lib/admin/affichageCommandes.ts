import type {
  Commande,
  LigneCommande,
  Remboursement,
} from "@/lib/types/commande";

// Ce que la page des commandes partage entre le serveur (lecture des filtres)
// et le navigateur (liens, montants, dates) : rien ici ne lit la base.

// --- Filtres, lus dans l'adresse ---
// /admin/commandes?statut=pretes&q=dupont&page=2&commande=<id>
// Les valeurs par défaut n'y figurent pas : /admin/commandes = À préparer.

export type Onglet =
  | "a-preparer"
  | "pretes"
  | "remboursees"
  | "non-payees"
  | "toutes";

export const ONGLETS: {
  code: Onglet;
  libelle: string;
  statut: Commande["statut"] | null;
}[] = [
  { code: "a-preparer", libelle: "À préparer", statut: "payee" },
  { code: "pretes", libelle: "Prêtes", statut: "prete" },
  { code: "remboursees", libelle: "Remboursées", statut: "remboursee" },
  { code: "non-payees", libelle: "Non payées", statut: "en_attente" },
  { code: "toutes", libelle: "Toutes", statut: null },
];

// La page s'ouvre sur le travail à faire
export const ONGLET_PAR_DEFAUT: Onglet = "a-preparer";

export const TAILLE_PAGE = 25;

const CHEMIN = "/admin/commandes";
const LONGUEUR_RECHERCHE = 80;

export type FiltresCommandes = {
  onglet: Onglet;
  // Espaces superflus retirés
  recherche: string;
  page: number;
  // La commande ouverte dans le panneau
  commande: string | null;
};

type Parametres = Record<string, string | string[] | undefined>;

const premier = (valeur: string | string[] | undefined) =>
  Array.isArray(valeur) ? valeur[0] : valeur;

// Une valeur inconnue revient au défaut
export function lireFiltres(parametres: Parametres): FiltresCommandes {
  const statut = premier(parametres.statut);
  const page = Number(premier(parametres.page));
  return {
    onglet:
      ONGLETS.find((onglet) => onglet.code === statut)?.code ??
      ONGLET_PAR_DEFAUT,
    recherche: normaliserRecherche(premier(parametres.q) ?? ""),
    page: Number.isInteger(page) && page > 1 ? page : 1,
    commande: premier(parametres.commande)?.trim() || null,
  };
}

export function normaliserRecherche(texte: string) {
  return texte.replace(/\s+/g, " ").trim().slice(0, LONGUEUR_RECHERCHE);
}

// Les mots cherchés, sans les caractères qui ont un sens dans un filtre
// PostgREST (virgules, parenthèses, jokers) : chacun doit se trouver dans le
// nom, le prénom, l'e-mail ou le téléphone.
export function motsRecherche(recherche: string) {
  return recherche
    .split(" ")
    .map((mot) => mot.replace(/[^\p{L}\p{N}@.+'-]/gu, ""))
    .filter(Boolean)
    .slice(0, 5);
}

// L'adresse de la liste ; « commande » ouvre le panneau de cette commande
export function adresseCommandes({
  onglet = ONGLET_PAR_DEFAUT,
  recherche = "",
  page = 1,
  commande = null,
}: Partial<FiltresCommandes> = {}) {
  const parametres = new URLSearchParams();
  if (onglet !== ONGLET_PAR_DEFAUT) parametres.set("statut", onglet);
  if (recherche) parametres.set("q", recherche);
  if (page > 1) parametres.set("page", String(page));
  if (commande) parametres.set("commande", commande);
  const texte = parametres.toString();
  return texte ? `${CHEMIN}?${texte}` : CHEMIN;
}

// --- Montants et dates ---

const MONTANT = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
});

// « 45,00 € » : deux décimales partout, pour que les montants s'alignent
export function formaterMontant(montant: number) {
  return MONTANT.format(montant);
}

const FUSEAU = "Europe/Paris";
const JOUR = new Intl.DateTimeFormat("fr-FR", {
  timeZone: FUSEAU,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const HEURE = new Intl.DateTimeFormat("fr-FR", {
  timeZone: FUSEAU,
  hour: "2-digit",
  minute: "2-digit",
});
const JOUR_MOIS = new Intl.DateTimeFormat("fr-FR", {
  timeZone: FUSEAU,
  day: "numeric",
  month: "short",
});
const JOUR_MOIS_ANNEE = new Intl.DateTimeFormat("fr-FR", {
  timeZone: FUSEAU,
  day: "numeric",
  month: "short",
  year: "numeric",
});
const COMPLETE = new Intl.DateTimeFormat("fr-FR", {
  timeZone: FUSEAU,
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

// Le jour du calendrier de Paris, compté en jours depuis 1970, et son année :
// le serveur (en UTC) et le navigateur donnent le même résultat
function jourDeParis(date: Date) {
  const [j = 1, m = 1, a = 1970] = JOUR.format(date).split("/").map(Number);
  return { numero: Date.UTC(a, m - 1, j) / 86_400_000, annee: a };
}

// « Aujourd’hui, 14:32 », « Hier, 09:10 », « Il y a 3 jours », « 17 nov. »,
// « 17 nov. 2025 » : l'âge compte plus que la date exacte dans une file
export function quand(date: string, maintenant: number) {
  const instant = new Date(date);
  const jour = jourDeParis(instant);
  const aujourdhui = jourDeParis(new Date(maintenant));
  const jours = aujourdhui.numero - jour.numero;
  if (jours <= 0) return `Aujourd’hui, ${HEURE.format(instant)}`;
  if (jours === 1) return `Hier, ${HEURE.format(instant)}`;
  if (jours < 7) return `Il y a ${jours} jours`;
  return (jour.annee === aujourdhui.annee ? JOUR_MOIS : JOUR_MOIS_ANNEE).format(
    instant,
  );
}

// « lundi 17 novembre 2026 à 10:05 »
export function dateComplete(date: string) {
  return COMPLETE.format(new Date(date));
}

// --- Articles ---

// « cle-C20AY1 », ou « cle-C20AY1#2 » pour une deuxième ligne de la même clé
// (voir creerSessionPaiement)
export function referenceLigne(ligne: Pick<LigneCommande, "id">) {
  return ligne.id.replace(/^cle-/, "").replace(/#\d+$/, "");
}

// De quoi distinguer deux lignes de la même clé : « Réf. C20AY1 · N° 1234 »
export function identiteLigne(
  ligne: Pick<LigneCommande, "id" | "justificatifs">,
) {
  const numero = ligne.justificatifs?.numeroCle;
  return `Réf. ${referenceLigne(ligne)}${numero ? ` · N° ${numero}` : ""}`;
}

export function nombreArticles(commande: Pick<Commande, "lignes">) {
  return commande.lignes.reduce((total, ligne) => total + ligne.quantite, 0);
}

export function pluriel(
  nombre: number,
  singulier: string,
  plurielForme = `${singulier}s`,
) {
  return `${nombre} ${nombre > 1 ? plurielForme : singulier}`;
}

// --- Remboursements ---

// Exemplaires déjà remboursés, par ligne de la commande
export function quantitesRemboursees(remboursements: Remboursement[]) {
  const parLigne: Record<string, number> = {};
  for (const remboursement of remboursements) {
    for (const { ligneId, quantite } of remboursement.lignesRemboursees) {
      parLigne[ligneId] = (parLigne[ligneId] ?? 0) + quantite;
    }
  }
  return parLigne;
}

// Même règle que rembourserCommande : le supplément sans carte d'une ligne est
// rendu avec son dernier exemplaire
export function montantRembourse(
  ligne: LigneCommande,
  dejaRembourses: number,
  enPlus: number,
) {
  if (enPlus <= 0) return 0;
  const dernier = dejaRembourses + enPlus >= ligne.quantite;
  return ligne.prix * enPlus + (dernier ? (ligne.supplement ?? 0) : 0);
}
