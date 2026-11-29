import type { CleLiee } from "@/lib/admin/attestations";

// Ce que la page des attestations partage entre le serveur et le navigateur :
// textes, dates et tailles. Rien ici ne lit la base.

const DATE = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "Europe/Paris",
  day: "numeric",
  month: "long",
  year: "numeric",
});

// « 12 mars 2026 »
export function dateAjout(date: string) {
  return DATE.format(new Date(date));
}

export function pluriel(
  nombre: number,
  singulier: string,
  plurielForme = `${singulier}s`,
) {
  return `${nombre} ${nombre > 1 ? plurielForme : singulier}`;
}

// --- Clés qui demandent une attestation ---

// Les marques des clés, de la plus représentée à la moins
function marques(cles: CleLiee[]) {
  const nombres = new Map<string, number>();
  for (const { marque } of cles)
    nombres.set(marque, (nombres.get(marque) ?? 0) + 1);
  return [...nombres.entries()]
    .sort(
      ([marqueA, nombreA], [marqueB, nombreB]) =>
        nombreB - nombreA || marqueA.localeCompare(marqueB, "fr"),
    )
    .map(([marque]) => marque);
}

const LISTE = new Intl.ListFormat("fr", { type: "conjunction" });

// « Silca », « Vachette et Héraclès », « Vachette, Héraclès et 2 autres marques »
function listeMarques(cles: CleLiee[]) {
  const toutes = marques(cles);
  if (toutes.length <= 3) return LISTE.format(toutes);
  return `${toutes.slice(0, 2).join(", ")} et ${toutes.length - 2} autres marques`;
}

// « 50 clés Silca » ; null si aucune clé ne la demande
export function clesConcernees(cles: CleLiee[]) {
  if (cles.length === 0) return null;
  return `${pluriel(cles.length, "clé")} ${listeMarques(cles)}`;
}

// Ce que la suppression change pour les clients
export function consequenceSuppression(cles: CleLiee[]) {
  if (cles.length === 0)
    return "Aucune clé ne la demande. Le PDF sera supprimé définitivement.";
  const proposeront =
    cles.length === 1
      ? `La clé ${listeMarques(cles)} qui la demande ne proposera plus ce document`
      : `Les ${pluriel(cles.length, "clé")} ${listeMarques(cles)} qui la demandent ne proposeront plus ce document`;
  return `${proposeront} à vos clients. Le PDF sera supprimé définitivement.`;
}

// Par marque, puis par référence
export function clesTriees(cles: CleLiee[]) {
  return [...cles].sort(
    (a, b) =>
      a.marque.localeCompare(b.marque, "fr") ||
      a.reference.localeCompare(b.reference, "fr", { numeric: true }),
  );
}

// --- Fichiers ---

const KILO = new Intl.NumberFormat("fr-FR", {
  style: "unit",
  unit: "kilobyte",
  maximumFractionDigits: 0,
});
const MEGA = new Intl.NumberFormat("fr-FR", {
  style: "unit",
  unit: "megabyte",
  maximumFractionDigits: 1,
});

// « 245 ko », « 1,2 Mo »
export function formaterTaille(octets: number) {
  const ko = octets / 1024;
  return ko < 1024
    ? KILO.format(Math.max(1, Math.round(ko)))
    : MEGA.format(ko / 1024);
}

// « attestation_vachette-pro.pdf » → « Attestation vachette pro »
export function nomDepuisFichier(nomFichier: string) {
  const texte = nomFichier
    .replace(/\.pdf$/i, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return texte.charAt(0).toUpperCase() + texte.slice(1);
}

// --- Recherche ---

// Sans accents ni majuscules : « heracles » trouve « Héraclès »
export function normaliser(texte: string) {
  return texte
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}
