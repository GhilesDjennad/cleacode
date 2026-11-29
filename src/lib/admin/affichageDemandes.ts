import type { DemandeDevis } from "@/lib/types/demande-devis";
import { arrondirAuCentime, estMontantValide } from "@/lib/validation";

// Ce que la page des demandes de devis partage entre le serveur (lecture des
// filtres) et le navigateur (liens, montants, dates) : rien ici ne lit la base.

// --- La demande, telle que la page l'affiche ---

export type DemandeAdmin = Pick<
  DemandeDevis,
  | "id"
  | "prenom"
  | "nom"
  | "email"
  | "telephone"
  | "photoFacePath"
  | "photoCotePath"
  | "statut"
  | "createdAt"
> & {
  // null tant que le devis n'est pas envoyé
  montantDevis: number | null;
  // 0 si rien n'a été remboursé
  montantRembourse: number;
  devisEnvoyeAt: string | null;
};

export type RemboursementDevis = {
  id: string;
  montant: number;
  createdAt: string;
};

// Ce qui peut encore être rendu au client
export function resteRemboursable(
  demande: Pick<DemandeAdmin, "montantDevis" | "montantRembourse">,
) {
  return Math.max(
    0,
    arrondirAuCentime((demande.montantDevis ?? 0) - demande.montantRembourse),
  );
}

// --- Filtres, lus dans l'adresse ---
// /admin/demandes-devis?statut=a-preparer&q=dupont&page=2&demande=<id>
// Les valeurs par défaut n'y figurent pas : /admin/demandes-devis = À chiffrer.

export type Onglet =
  | "a-chiffrer"
  | "a-preparer"
  | "envoyes"
  | "pretes"
  | "refusees"
  | "remboursees"
  | "toutes";

// Les deux files de travail d'abord : leur somme est la pastille « à traiter »
// de la barre latérale. Puis le reste du parcours d'une demande.
export const ONGLETS: {
  code: Onglet;
  libelle: string;
  statut: DemandeAdmin["statut"] | null;
}[] = [
  { code: "a-chiffrer", libelle: "À chiffrer", statut: "nouvelle" },
  { code: "a-preparer", libelle: "À préparer", statut: "payee" },
  { code: "envoyes", libelle: "Devis envoyés", statut: "devis_envoye" },
  { code: "pretes", libelle: "Prêtes", statut: "prete" },
  { code: "refusees", libelle: "Refusées", statut: "refusee" },
  { code: "remboursees", libelle: "Remboursées", statut: "remboursee" },
  { code: "toutes", libelle: "Toutes", statut: null },
];

// La page s'ouvre sur le travail à faire
export const ONGLET_PAR_DEFAUT: Onglet = "a-chiffrer";

// Ce qui attend l'admin : la plus ancienne demande en haut, compteur en couleur
export function estFileDeTravail(onglet: Onglet) {
  return onglet === "a-chiffrer" || onglet === "a-preparer";
}

export const TAILLE_PAGE = 25;

const CHEMIN = "/admin/demandes-devis";
const LONGUEUR_RECHERCHE = 80;

export type FiltresDemandes = {
  onglet: Onglet;
  // Espaces superflus retirés
  recherche: string;
  page: number;
  // La demande ouverte dans le panneau
  demande: string | null;
};

type Parametres = Record<string, string | string[] | undefined>;

const premier = (valeur: string | string[] | undefined) =>
  Array.isArray(valeur) ? valeur[0] : valeur;

// Une valeur inconnue revient au défaut
export function lireFiltres(parametres: Parametres): FiltresDemandes {
  const statut = premier(parametres.statut);
  const page = Number(premier(parametres.page));
  return {
    onglet:
      ONGLETS.find((onglet) => onglet.code === statut)?.code ??
      ONGLET_PAR_DEFAUT,
    recherche: normaliserRecherche(premier(parametres.q) ?? ""),
    page: Number.isInteger(page) && page > 1 ? page : 1,
    demande: premier(parametres.demande)?.trim() || null,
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

// L'adresse de la liste ; « demande » ouvre le panneau de cette demande
export function adresseDemandes({
  onglet = ONGLET_PAR_DEFAUT,
  recherche = "",
  page = 1,
  demande = null,
}: Partial<FiltresDemandes> = {}) {
  const parametres = new URLSearchParams();
  if (onglet !== ONGLET_PAR_DEFAUT) parametres.set("statut", onglet);
  if (recherche) parametres.set("q", recherche);
  if (page > 1) parametres.set("page", String(page));
  if (demande) parametres.set("demande", demande);
  const texte = parametres.toString();
  return texte ? `${CHEMIN}?${texte}` : CHEMIN;
}

// --- Montants ---

const MONTANT = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
});

// « 45,00 € » : deux décimales partout, pour que les montants s'alignent
export function formaterMontant(montant: number) {
  return MONTANT.format(montant);
}

// Le montant tapé, en euros : « 45 », « 45,5 », « 45.50 », « 45,50 € ».
// null s'il ne se lit pas comme un montant (lettres, trois décimales…).
export function lireMontant(texte: string): number | null {
  // \s couvre aussi les espaces insécables (« 1 200,50 »)
  const nettoye = texte.replace(/[\s€]/g, "").replace(",", ".");
  if (!/^\d+(\.\d{0,2})?$/.test(nettoye)) return null;
  return Number(nettoye);
}

// Un montant prêt à être modifié dans un champ : « 45,00 »
export function montantSaisi(montant: number) {
  return montant.toFixed(2).replace(".", ",");
}

export type VerificationMontant =
  | { ok: true; montant: number }
  | { ok: false; erreur: string };

// Le montant d'un champ, vérifié avant l'envoi : celui d'un devis (jusqu'au
// maximum autorisé) ou celui d'un remboursement (jusqu'à ce qui reste)
export function verifierMontant(
  saisie: string,
  maximum: number,
  siVide: string,
): VerificationMontant {
  if (saisie.trim() === "") return { ok: false, erreur: siVide };
  const montant = lireMontant(saisie);
  if (montant === null) {
    return {
      ok: false,
      erreur: "Saisissez un montant en euros, par exemple 45 ou 45,50.",
    };
  }
  if (!estMontantValide(montant) || montant > maximum) {
    return {
      ok: false,
      erreur: `Le montant doit être compris entre ${formaterMontant(0.01)} et ${formaterMontant(maximum)}.`,
    };
  }
  return { ok: true, montant };
}

// --- Dates ---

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
const JOUR_EN_LETTRES = new Intl.DateTimeFormat("fr-FR", {
  timeZone: FUSEAU,
  weekday: "long",
  day: "numeric",
  month: "long",
});

// Le jour du calendrier de Paris, compté en jours depuis 1970, et son année :
// le serveur (en UTC) et le navigateur donnent le même résultat
function jourDeParis(date: Date) {
  const [j = 1, m = 1, a = 1970] = JOUR.format(date).split("/").map(Number);
  return { numero: Date.UTC(a, m - 1, j) / 86_400_000, annee: a };
}

type Moment =
  | { sorte: "aujourdhui" | "hier"; heure: string }
  | { sorte: "jours"; jours: number }
  | { sorte: "date"; date: string };

function moment(date: string, maintenant: number): Moment {
  const instant = new Date(date);
  const jour = jourDeParis(instant);
  const aujourdhui = jourDeParis(new Date(maintenant));
  const jours = aujourdhui.numero - jour.numero;
  if (jours <= 0) return { sorte: "aujourdhui", heure: HEURE.format(instant) };
  if (jours === 1) return { sorte: "hier", heure: HEURE.format(instant) };
  if (jours < 7) return { sorte: "jours", jours };
  return {
    sorte: "date",
    date: (jour.annee === aujourdhui.annee
      ? JOUR_MOIS
      : JOUR_MOIS_ANNEE
    ).format(instant),
  };
}

// « Aujourd’hui, 14:32 », « Hier, 09:10 », « Il y a 3 jours », « 17 nov. »,
// « 17 nov. 2025 » : l'âge compte plus que la date exacte dans une file
export function quand(date: string, maintenant: number) {
  const m = moment(date, maintenant);
  switch (m.sorte) {
    case "aujourdhui":
      return `Aujourd’hui, ${m.heure}`;
    case "hier":
      return `Hier, ${m.heure}`;
    case "jours":
      return `Il y a ${m.jours} jours`;
    case "date":
      return m.date;
  }
}

// La même chose au fil d'une phrase : « envoyé il y a 3 jours », « envoyé
// aujourd’hui à 14:32 », « envoyé le 17 nov. »
export function depuis(date: string, maintenant: number) {
  const m = moment(date, maintenant);
  switch (m.sorte) {
    case "aujourdhui":
      return `aujourd’hui à ${m.heure}`;
    case "hier":
      return `hier à ${m.heure}`;
    case "jours":
      return `il y a ${m.jours} jours`;
    case "date":
      return `le ${m.date}`;
  }
}

// « mardi 12 novembre 2026 à 10:14 »
export function dateComplete(date: string) {
  return COMPLETE.format(new Date(date));
}

// « vendredi 28 novembre »
export function jourEnLettres(instant: number) {
  return JOUR_EN_LETTRES.format(new Date(instant));
}

export function pluriel(
  nombre: number,
  singulier: string,
  plurielForme = `${singulier}s`,
) {
  return `${nombre} ${nombre > 1 ? plurielForme : singulier}`;
}
