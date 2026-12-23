import {
  ONGLETS,
  TAILLE_PAGE,
  motsRecherche,
  type FiltresCommandes,
  type Onglet,
} from "@/lib/admin/affichageCommandes";
import { gererErreurChargement } from "@/lib/chargement";
import { createClient } from "@/lib/supabase/server";
import type { Commande, Remboursement } from "@/lib/types/commande";

const CONTEXTE = "Commandes de clés brevetées";

// Les colonnes du type Commande, pour la liste comme pour le panneau
const COLONNES =
  "id, nom, prenom, email, telephone, rue, code_postal, ville, lignes, total, statut, created_at";

// Chaque mot cherché doit apparaître dans l'un de ces champs
const CHAMPS_RECHERCHE = ["nom", "prenom", "email", "telephone"];

export type ListeCommandes = {
  commandes: Commande[];
  // Commandes de l'onglet, recherche comprise, toutes pages confondues
  total: number;
  // La page affichée : la dernière si l'adresse en demande une au-delà
  page: number;
  pages: number;
  // Par onglet, recherche comprise
  compteurs: Record<Onglet, number>;
  // L'instant de la lecture (ms) : le « maintenant » des dates relatives
  luA: number;
};

export type CommandeOuverte =
  | { etat: "trouvee"; commande: Commande; remboursements: Remboursement[] }
  | { etat: "introuvable" }
  | { etat: "erreur" };

type Client = Awaited<ReturnType<typeof createClient>>;

export async function chargerCommandes(
  filtres: FiltresCommandes,
): Promise<ListeCommandes> {
  const luA = Date.now();
  const supabase = await createClient();
  const mots = motsRecherche(filtres.recherche);

  const compteurs = await compterParOnglet(supabase, mots);
  const total = compteurs[filtres.onglet];
  const pages = Math.max(1, Math.ceil(total / TAILLE_PAGE));
  const page = Math.min(filtres.page, pages);
  const debut = (page - 1) * TAILLE_PAGE;
  const statut = ONGLETS.find(
    (onglet) => onglet.code === filtres.onglet,
  )?.statut;
  // À préparer : la plus ancienne en haut, c'est elle qui attend depuis le plus longtemps
  const croissant = filtres.onglet === "a-preparer";

  let requete = supabase.from("commandes").select(COLONNES);
  if (statut) requete = requete.eq("statut", statut);
  const { data, error } = await avecRecherche(requete, mots)
    .order("created_at", { ascending: croissant })
    .order("id", { ascending: croissant })
    .range(debut, debut + TAILLE_PAGE - 1);
  if (error) gererErreurChargement(error, `${CONTEXTE} – liste`);

  const rangees = data ?? [];
  const rembourse = await sommesRemboursees(
    supabase,
    rangees.map((rangee) => rangee.id),
  );
  return {
    commandes: rangees.map((rangee) =>
      versCommande(rangee, rembourse.get(rangee.id) ?? 0),
    ),
    total,
    page,
    pages,
    compteurs,
    luA,
  };
}

// La commande du panneau, avec ses remboursements. Une adresse périmée ou mal
// recopiée ne casse pas la page : le panneau dit que la commande est introuvable.
export async function chargerCommande(id: string): Promise<CommandeOuverte> {
  const supabase = await createClient();
  const [reponseCommande, reponseRemboursements] = await Promise.all([
    supabase.from("commandes").select(COLONNES).eq("id", id).maybeSingle(),
    supabase
      .from("remboursements")
      .select("id, montant, lignes_remboursees, created_at")
      .eq("commande_id", id)
      .order("created_at", { ascending: false }),
  ]);

  const { data: rangee, error } = reponseCommande;
  // 22P02 : l'identifiant n'a pas la forme attendue
  if (error?.code === "22P02") return { etat: "introuvable" };
  if (error) return erreurCommande(id, error.message);
  if (!rangee) return { etat: "introuvable" };

  // Sans l'historique des remboursements, on ne sait plus ce qui reste à
  // rembourser : la commande n'est pas affichée à moitié
  const { data: rangeesRemboursements, error: erreurRemboursements } =
    reponseRemboursements;
  if (erreurRemboursements)
    return erreurCommande(id, erreurRemboursements.message);

  const remboursements: Remboursement[] = (rangeesRemboursements ?? []).map(
    (remboursement) => ({
      id: remboursement.id,
      montant: remboursement.montant,
      lignesRemboursees: remboursement.lignes_remboursees,
      createdAt: remboursement.created_at,
    }),
  );
  const rembourse = remboursements.reduce(
    (somme, remboursement) => somme + remboursement.montant,
    0,
  );
  return {
    etat: "trouvee",
    commande: versCommande(rangee, rembourse),
    remboursements,
  };
}

function erreurCommande(id: string, message: string): CommandeOuverte {
  console.error(`${CONTEXTE} – commande ${id} :`, message);
  return { etat: "erreur" };
}

async function compterParOnglet(supabase: Client, mots: string[]) {
  const compteurs: Record<Onglet, number> = {
    "a-preparer": 0,
    pretes: 0,
    remboursees: 0,
    "non-payees": 0,
    toutes: 0,
  };
  await Promise.all(
    ONGLETS.map(async ({ code, statut }) => {
      let requete = supabase
        .from("commandes")
        .select("id", { count: "exact", head: true });
      if (statut) requete = requete.eq("statut", statut);
      const { count, error } = await avecRecherche(requete, mots);
      if (error)
        gererErreurChargement(error, `${CONTEXTE} – nombre « ${code} »`);
      compteurs[code] = count ?? 0;
    }),
  );
  return compteurs;
}

async function sommesRemboursees(supabase: Client, ids: string[]) {
  const sommes = new Map<string, number>();
  if (ids.length === 0) return sommes;
  const { data, error } = await supabase
    .from("remboursements")
    .select("commande_id, montant")
    .in("commande_id", ids);
  if (error) gererErreurChargement(error, `${CONTEXTE} – remboursements`);
  for (const { commande_id, montant } of data ?? []) {
    sommes.set(commande_id, (sommes.get(commande_id) ?? 0) + montant);
  }
  return sommes;
}

// Chaque mot doit apparaître dans le nom, le prénom, l'e-mail ou le téléphone,
// ou être un numéro de commande
function avecRecherche<Requete extends { or(filtres: string): Requete }>(
  requete: Requete,
  mots: string[],
) {
  return mots.reduce(
    (suite, mot) =>
      suite.or(
        [
          ...CHAMPS_RECHERCHE.map((champ) => `${champ}.ilike.*${mot}*`),
          ...filtreNumero(mot),
        ].join(","),
      ),
    requete,
  );
}

// Le numéro d'une commande est le début de son identifiant (numeroCourt) :
// on cherche entre le premier et le dernier identifiant qui commencent ainsi
function filtreNumero(mot: string) {
  if (!/^[0-9a-f]{8}$/i.test(mot)) return [];
  const debut = `${mot}-0000-0000-0000-000000000000`;
  const fin = `${mot}-ffff-ffff-ffff-ffffffffffff`;
  return [`and(id.gte.${debut},id.lte.${fin})`];
}

// Une rangée de la table commandes, telle que COLONNES la lit
type RangeeCommande = {
  id: Commande["id"];
  nom: Commande["nom"];
  prenom: Commande["prenom"];
  email: Commande["email"];
  telephone: Commande["telephone"];
  rue: Commande["rue"];
  code_postal: Commande["codePostal"];
  ville: Commande["ville"];
  lignes: Commande["lignes"];
  total: Commande["total"];
  statut: Commande["statut"];
  created_at: Commande["createdAt"];
};

// Toute nouvelle colonne doit être ajoutée ici ET dans COLONNES
function versCommande(
  rangee: RangeeCommande,
  montantRembourse: number,
): Commande {
  return {
    id: rangee.id,
    nom: rangee.nom,
    prenom: rangee.prenom,
    email: rangee.email,
    telephone: rangee.telephone,
    rue: rangee.rue,
    codePostal: rangee.code_postal,
    ville: rangee.ville,
    lignes: rangee.lignes,
    total: rangee.total,
    montantRembourse,
    statut: rangee.statut,
    createdAt: rangee.created_at,
  };
}
