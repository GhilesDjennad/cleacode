import { redirect } from "next/navigation";
import type { PostgrestError } from "@supabase/supabase-js";
import { verifierAdmin } from "@/lib/admin/verifierAdmin";
import { gererErreurChargement } from "@/lib/chargement";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Periode } from "@/lib/admin/periodes";

// Chiffres de l'accueil de l'administration : ce qui attend maintenant, et
// l'activité de la période comparée à la période précédente.

// Une commande ou un devis compte dans le chiffre d'affaires dès qu'il est
// payé, même remboursé ensuite : le remboursement est déduit à part.
const STATUTS_PAYES = ["payee", "prete", "remboursee"] as const;

// Supabase renvoie au plus 1 000 lignes par requête, sans erreur au-delà :
// les montants sont lus par paquets.
const TAILLE_PAGE = 1000;

// Pour « Tout » : avant toutes les données
const DEPUIS_TOUJOURS = "2000-01-01T00:00:00.000Z";

// precedent : null quand il n'y a rien à comparer (« Tout »)
export type Comparable = { actuel: number; precedent: number | null };

export type EnAttente = { nombre: number; plusAncienne: Date | null };

export type DonneesAccueil = {
  aTraiter: {
    devisAEnvoyer: EnAttente;
    commandesAPreparer: EnAttente;
    devisAPreparer: number;
    devisEnAttenteDePaiement: number;
    clientsProActifs: number;
  };
  activite: {
    chiffreAffaires: Comparable;
    ventesCommandes: number;
    ventesDevis: number;
    remboursements: number;
    commandes: Comparable;
    demandesDevis: Comparable;
    commandesFord: Comparable;
    facturationFord: Comparable;
  };
};

export async function chargerAccueil(
  periode: Periode,
): Promise<DonneesAccueil> {
  // La clé de service ignore les règles d'accès de la base : la page vérifie
  // le rôle elle-même, sans compter sur le layout ni sur proxy.ts.
  if (!(await verifierAdmin())) redirect("/admin/login");

  const admin = createAdminClient();
  const intervalles = intervallesDe(periode);
  // Une seule lecture couvre la période et celle d'avant
  const depuis = intervalles.precedente?.debut ?? intervalles.actuelle.debut;
  const jusqua = intervalles.actuelle.fin;

  const [
    devisAEnvoyer,
    commandesAPreparer,
    devisAPreparer,
    devisEnAttenteDePaiement,
    clientsProActifs,
    commandes,
    devisPayes,
    remboursements,
    remboursementsDevis,
    facturesFord,
    demandesDevis,
    commandesFord,
  ] = await Promise.all([
    // En ce moment, quelle que soit la période
    enAttente(
      admin
        .from("demandes_devis")
        .select("created_at", { count: "exact" })
        .eq("statut", "nouvelle")
        .order("created_at", { ascending: true })
        .limit(1),
      "devis à envoyer",
    ),
    enAttente(
      admin
        .from("commandes")
        .select("created_at", { count: "exact" })
        .eq("statut", "payee")
        .order("created_at", { ascending: true })
        .limit(1),
      "commandes à préparer",
    ),
    compter(
      admin
        .from("demandes_devis")
        .select("id", { count: "exact", head: true })
        .eq("statut", "payee"),
      "devis payés à préparer",
    ),
    compter(
      admin
        .from("demandes_devis")
        .select("id", { count: "exact", head: true })
        .eq("statut", "devis_envoye"),
      "devis en attente de paiement",
    ),
    compter(
      admin
        .from("clients")
        .select("id", { count: "exact", head: true })
        .eq("actif", true),
      "clients pro actifs",
    ),

    // Sur la période et la précédente
    toutesLesLignes(
      (de, a) =>
        admin
          .from("commandes")
          .select("total, created_at")
          .in("statut", [...STATUTS_PAYES])
          .gte("created_at", depuis)
          .lt("created_at", jusqua)
          .order("created_at")
          .order("id")
          .range(de, a),
      "commandes payées",
    ),
    toutesLesLignes(
      (de, a) =>
        admin
          .from("demandes_devis")
          .select("montant_devis, created_at")
          .in("statut", [...STATUTS_PAYES])
          .gte("created_at", depuis)
          .lt("created_at", jusqua)
          .order("created_at")
          .order("id")
          .range(de, a),
      "devis payés",
    ),
    toutesLesLignes(
      (de, a) =>
        admin
          .from("remboursements")
          .select("montant, created_at")
          .gte("created_at", depuis)
          .lt("created_at", jusqua)
          .order("created_at")
          .order("id")
          .range(de, a),
      "remboursements",
    ),
    toutesLesLignes(
      (de, a) =>
        admin
          .from("remboursements_devis")
          .select("montant, created_at")
          .gte("created_at", depuis)
          .lt("created_at", jusqua)
          .order("created_at")
          .order("id")
          .range(de, a),
      "remboursements devis",
    ),
    toutesLesLignes(
      (de, a) =>
        admin
          .from("factures_ford")
          .select("montant_total, created_at")
          .gte("created_at", depuis)
          .lt("created_at", jusqua)
          .order("created_at")
          .order("id")
          .range(de, a),
      "factures FORD",
    ),
    compterParPeriode(
      intervalles,
      ({ debut, fin }) =>
        admin
          .from("demandes_devis")
          .select("id", { count: "exact", head: true })
          .gte("created_at", debut)
          .lt("created_at", fin),
      "demandes de devis",
    ),
    compterParPeriode(
      intervalles,
      ({ debut, fin }) =>
        admin
          .from("commandes_ford")
          .select("id", { count: "exact", head: true })
          .gte("created_at", debut)
          .lt("created_at", fin),
      "commandes FORD",
    ),
  ]);

  const repartir = repartiteur(intervalles);
  const ventesCommandes = repartir(commandes, (ligne) => ligne.total);
  const ventesDevis = repartir(devisPayes, (ligne) => ligne.montant_devis ?? 0);
  const rembourse = repartir(
    [...remboursements, ...remboursementsDevis],
    (ligne) => ligne.montant,
  );
  const comparable = (totaux: Totaux): Comparable => ({
    actuel: arrondi(totaux.actuel),
    precedent: intervalles.precedente ? arrondi(totaux.precedent) : null,
  });

  return {
    aTraiter: {
      devisAEnvoyer,
      commandesAPreparer,
      devisAPreparer,
      devisEnAttenteDePaiement,
      clientsProActifs,
    },
    activite: {
      chiffreAffaires: comparable({
        actuel: ventesCommandes.actuel + ventesDevis.actuel - rembourse.actuel,
        precedent:
          ventesCommandes.precedent +
          ventesDevis.precedent -
          rembourse.precedent,
      }),
      ventesCommandes: arrondi(ventesCommandes.actuel),
      ventesDevis: arrondi(ventesDevis.actuel),
      remboursements: arrondi(rembourse.actuel),
      commandes: comparable(repartir(commandes, () => 1)),
      demandesDevis: comparable(demandesDevis),
      commandesFord: comparable(commandesFord),
      facturationFord: comparable(
        repartir(facturesFord, (ligne) => ligne.montant_total),
      ),
    },
  };
}

// --- Intervalles en texte ISO, comme Supabase les attend ---

type IntervalleIso = { debut: string; fin: string };
type Intervalles = {
  actuelle: IntervalleIso;
  precedente: IntervalleIso | null;
};

function intervallesDe(periode: Periode): Intervalles {
  return {
    actuelle: {
      debut: periode.debut?.toISOString() ?? DEPUIS_TOUJOURS,
      fin: periode.fin.toISOString(),
    },
    precedente: periode.precedente && {
      debut: periode.precedente.debut.toISOString(),
      fin: periode.precedente.fin.toISOString(),
    },
  };
}

type Totaux = { actuel: number; precedent: number };

// Range chaque ligne dans la période ou dans la précédente. Entre les deux,
// il peut rester un trou (du 24 au 31 octobre quand on compare le 1er–24
// novembre au 1er–24 octobre) : ces lignes-là ne comptent nulle part.
function repartiteur({ actuelle, precedente }: Intervalles) {
  const dans = (instant: number, intervalle: IntervalleIso | null) =>
    intervalle !== null &&
    instant >= Date.parse(intervalle.debut) &&
    instant < Date.parse(intervalle.fin);

  return <Ligne extends { created_at: string }>(
    lignes: Ligne[],
    valeur: (ligne: Ligne) => number,
  ): Totaux => {
    const totaux = { actuel: 0, precedent: 0 };
    for (const ligne of lignes) {
      const instant = Date.parse(ligne.created_at);
      if (dans(instant, actuelle)) totaux.actuel += valeur(ligne);
      else if (dans(instant, precedente)) totaux.precedent += valeur(ligne);
    }
    return totaux;
  };
}

const arrondi = (montant: number) => Math.round(montant * 100) / 100;

// --- Lecture ---

// L'erreur telle que Supabase la renvoie, et telle que gererErreurChargement l'attend
type ReponseLignes<Ligne> = {
  data: Ligne[] | null;
  error: PostgrestError | null;
};
type ReponseNombre = { count: number | null; error: PostgrestError | null };
type ReponseAvecPremiere = ReponseNombre & {
  data: { created_at: string }[] | null;
};

const CONTEXTE = "accueil admin";

async function compter(requete: PromiseLike<ReponseNombre>, contexte: string) {
  const { count, error } = await requete;
  if (error) gererErreurChargement(error, `${CONTEXTE} – ${contexte}`);
  return count ?? 0;
}

async function compterParPeriode(
  { actuelle, precedente }: Intervalles,
  requete: (intervalle: IntervalleIso) => PromiseLike<ReponseNombre>,
  contexte: string,
): Promise<Totaux> {
  const [actuel, precedent] = await Promise.all([
    compter(requete(actuelle), contexte),
    precedente ? compter(requete(precedente), contexte) : 0,
  ]);
  return { actuel, precedent };
}

// Le nombre de lignes en attente et la date de la plus ancienne
async function enAttente(
  requete: PromiseLike<ReponseAvecPremiere>,
  contexte: string,
): Promise<EnAttente> {
  const { data, count, error } = await requete;
  if (error) gererErreurChargement(error, `${CONTEXTE} – ${contexte}`);
  const plusAncienne = data?.[0]?.created_at;
  return {
    nombre: count ?? 0,
    plusAncienne: plusAncienne ? new Date(plusAncienne) : null,
  };
}

// Toutes les lignes, page par page. Le tri par date puis par id garde
// l'ordre stable d'une page à l'autre.
async function toutesLesLignes<Ligne>(
  page: (de: number, a: number) => PromiseLike<ReponseLignes<Ligne>>,
  contexte: string,
): Promise<Ligne[]> {
  const lignes: Ligne[] = [];
  for (let de = 0; ; de += TAILLE_PAGE) {
    const { data, error } = await page(de, de + TAILLE_PAGE - 1);
    if (error) gererErreurChargement(error, `${CONTEXTE} – ${contexte}`);
    const recues = data ?? [];
    lignes.push(...recues);
    if (recues.length < TAILLE_PAGE) return lignes;
  }
}
