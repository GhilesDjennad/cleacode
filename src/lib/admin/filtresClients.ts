import { aAccesFord, nomAffiche, normaliser } from "@/lib/admin/fichesClients";
import type { Client } from "@/lib/types/client";

// La recherche, les filtres et le tri de la liste, et leur place dans
// l'adresse (?q=…&statut=suspendus&ford=1&tri=societe, ?client=… ou
// ?inviter=1 pour le panneau). Tous les clients sont chargés : le tri se fait
// dans le navigateur.

export type Statut = "tous" | "actifs" | "suspendus";
export type Tri = "recents" | "societe" | "numero";

export type Filtres = {
  recherche: string;
  statut: Statut;
  ford: boolean;
  tri: Tri;
};

// Ce que le panneau montre
export type Cible =
  | { mode: "invitation" }
  | { mode: "client"; id: string }
  | null;

export const FILTRES_PAR_DEFAUT: Filtres = {
  recherche: "",
  statut: "tous",
  ford: false,
  tri: "recents",
};

type Parametres = {
  get(nom: string): string | null;
  has(nom: string): boolean;
};

export function lireFiltres(parametres: Parametres): Filtres {
  const statut = parametres.get("statut");
  const tri = parametres.get("tri");
  return {
    recherche: parametres.get("q") ?? "",
    statut: statut === "actifs" || statut === "suspendus" ? statut : "tous",
    ford: parametres.get("ford") === "1",
    tri: tri === "societe" || tri === "numero" ? tri : "recents",
  };
}

export function lireCible(parametres: Parametres): Cible {
  if (parametres.has("inviter")) return { mode: "invitation" };
  const id = parametres.get("client");
  return id ? { mode: "client", id } : null;
}

// L'ancien lien ?recherche=<n° client> (venu d'autres pages) ouvre la fiche
// de ce client ; s'il n'existe pas, le numéro est cherché dans la liste
export function lireDepart(parametres: Parametres, clients: readonly Client[]) {
  const filtres = lireFiltres(parametres);
  const ancien = parametres.get("recherche")?.trim();
  if (!ancien)
    return { filtres, cible: lireCible(parametres), ancienLien: false };
  const numero = ancien.toLocaleLowerCase("fr-FR");
  const client = clients.find(
    (candidat) =>
      candidat.numeroClient.trim().toLocaleLowerCase("fr-FR") === numero,
  );
  return client
    ? {
        filtres,
        cible: { mode: "client", id: String(client.id) } satisfies Cible,
        ancienLien: true,
      }
    : {
        filtres: { ...filtres, recherche: ancien },
        cible: null,
        ancienLien: true,
      };
}

export function memeCible(a: Cible, b: Cible) {
  if (a === null || b === null) return a === b;
  if (a.mode === "invitation" || b.mode === "invitation")
    return a.mode === b.mode;
  return a.id === b.id;
}

export function adresseClients(chemin: string, filtres: Filtres, cible: Cible) {
  const parametres = new URLSearchParams();
  const recherche = filtres.recherche.trim();
  if (recherche) parametres.set("q", recherche);
  if (filtres.statut !== "tous") parametres.set("statut", filtres.statut);
  if (filtres.ford) parametres.set("ford", "1");
  if (filtres.tri !== "recents") parametres.set("tri", filtres.tri);
  if (cible?.mode === "invitation") parametres.set("inviter", "1");
  if (cible?.mode === "client") parametres.set("client", cible.id);
  const texte = parametres.toString();
  return texte ? `${chemin}?${texte}` : chemin;
}

// Le tri n'est pas un filtre : il ne réduit pas la liste
export function filtresActifs(filtres: Filtres) {
  return Boolean(
    filtres.recherche.trim() || filtres.statut !== "tous" || filtres.ford,
  );
}

// --- Recherche ---

export type ClientIndexe = {
  client: Client;
  // Numéro, raison sociale, e-mail, adresse, normalisés
  texte: string;
  // Les téléphones, chiffres seuls : « 06 12 » trouve « 06.12.34.56.78 »
  chiffres: string;
  ford: boolean;
  // Date de création (ms), pour le tri
  creation: number;
};

export function indexer(clients: readonly Client[]): ClientIndexe[] {
  return clients.map((client) => ({
    client,
    texte: normaliser(
      [
        client.numeroClient,
        client.nomSociete ?? "",
        client.email,
        ...(client.adresses ?? []),
        client.codePostal ?? "",
        client.ville ?? "",
        client.pays ?? "",
      ].join(" "),
    ),
    chiffres: [client.telephone, client.portable]
      .map((numero) => (numero ?? "").replace(/\D/g, ""))
      .join(" "),
    ford: aAccesFord(client),
    creation: Date.parse(client.createdAt) || 0,
  }));
}

export type Resultat = {
  clients: ClientIndexe[];
  // Pour chaque filtre, le nombre de clients qu'il donnerait avec les autres
  parStatut: Record<Statut, number>;
  ford: number;
};

// Chaque mot cherché doit apparaître quelque part dans la fiche
export function filtrer(
  index: readonly ClientIndexe[],
  filtres: Filtres,
): Resultat {
  const mots = normaliser(filtres.recherche).split(" ").filter(Boolean);
  const resultat: Resultat = {
    clients: [],
    parStatut: { tous: 0, actifs: 0, suspendus: 0 },
    ford: 0,
  };

  for (const entree of index) {
    if (!mots.every((mot) => correspond(entree, mot))) continue;
    const { actif } = entree.client;
    const statutRetenu =
      filtres.statut === "tous" || (filtres.statut === "actifs") === actif;
    const fordRetenu = !filtres.ford || entree.ford;

    if (fordRetenu) {
      resultat.parStatut.tous += 1;
      resultat.parStatut[actif ? "actifs" : "suspendus"] += 1;
    }
    if (statutRetenu && entree.ford) resultat.ford += 1;
    if (statutRetenu && fordRetenu) resultat.clients.push(entree);
  }
  return resultat;
}

// Un mot fait de chiffres est aussi cherché dans les téléphones
function correspond(entree: ClientIndexe, mot: string) {
  if (entree.texte.includes(mot)) return true;
  const chiffres = mot.replace(/[.\-()+]/g, "");
  return /^\d{2,}$/.test(chiffres) && entree.chiffres.includes(chiffres);
}

const ORDRE = new Intl.Collator("fr", { sensitivity: "base", numeric: true });

// « C1002 » avant « C1010 » ; sans raison sociale, après les autres
export function trier(entrees: readonly ClientIndexe[], tri: Tri) {
  const numero = (a: ClientIndexe, b: ClientIndexe) =>
    ORDRE.compare(a.client.numeroClient, b.client.numeroClient);
  const copie = [...entrees];
  if (tri === "numero") return copie.sort(numero);
  if (tri === "recents")
    return copie.sort((a, b) => b.creation - a.creation || numero(a, b));
  const sansSociete = (entree: ClientIndexe) =>
    entree.client.nomSociete?.trim() ? 0 : 1;
  return copie.sort(
    (a, b) =>
      sansSociete(a) - sansSociete(b) ||
      ORDRE.compare(nomAffiche(a.client), nomAffiche(b.client)) ||
      numero(a, b),
  );
}
