import { redirect } from "next/navigation";
import {
  ONGLETS,
  TAILLE_PAGE,
  estFileDeTravail,
  motsRecherche,
  type DemandeAdmin,
  type FiltresDemandes,
  type Onglet,
  type RemboursementDevis,
} from "@/lib/admin/affichageDemandes";
import { verifierAdmin } from "@/lib/admin/verifierAdmin";
import { gererErreurChargement } from "@/lib/chargement";
import { genererUrlPhotoDevis } from "@/lib/devis/actions";
import { DELAI_REFUS_AUTOMATIQUE_JOURS } from "@/lib/devis/delais";
import { filtreNumeroCourt } from "@/lib/numeroCourt";
import { createAdminClient } from "@/lib/supabase/admin";

const CONTEXTE = "Demandes de devis";

// Les colonnes de DemandeAdmin, pour la liste comme pour le panneau
const COLONNES =
  "id, prenom, nom, email, telephone, photo_face_path, photo_cote_path, statut, montant_devis, montant_rembourse, created_at, devis_envoye_at";

// Chaque mot cherché doit apparaître dans l'un de ces champs
const CHAMPS_RECHERCHE = ["nom", "prenom", "email", "telephone"];

export type ListeDemandes = {
  demandes: DemandeAdmin[];
  // Demandes de l'onglet, recherche comprise, toutes pages confondues
  total: number;
  // La page affichée : la dernière si l'adresse en demande une au-delà
  page: number;
  pages: number;
  // Par onglet, recherche comprise
  compteurs: Record<Onglet, number>;
  // L'instant de la lecture (ms) : le « maintenant » des dates relatives
  luA: number;
};

// Les liens signés des deux photos ; null si le stockage n'en a pas donné
export type PhotosDemande = { face: string | null; cote: string | null };

export type DemandeOuverte =
  | {
      etat: "trouvee";
      demande: DemandeAdmin;
      remboursements: RemboursementDevis[];
      photos: PhotosDemande;
      // Devis envoyé : l'instant (ms) où il sera refusé faute de paiement
      limitePaiement: number | null;
    }
  | { etat: "introuvable" }
  | { etat: "erreur" };

type Client = ReturnType<typeof createAdminClient>;

// La clé de service ignore les règles d'accès de la base : la page vérifie le
// rôle elle-même. Le layout le fait aussi, mais il n'est pas refait à chaque
// navigation dans l'administration, et la page peut être demandée sans lui.
async function clientAdmin() {
  if (!(await verifierAdmin())) redirect("/admin/login");
  return createAdminClient();
}

export async function chargerDemandes(
  filtres: FiltresDemandes,
): Promise<ListeDemandes> {
  const luA = Date.now();
  const supabase = await clientAdmin();
  const mots = motsRecherche(filtres.recherche);

  // La liste et les compteurs sont lus en même temps : la page demandée
  // n'est relue que si elle dépasse la dernière
  const [compteurs, lecture] = await Promise.all([
    compterParOnglet(supabase, mots),
    lirePage(supabase, filtres, mots, filtres.page),
  ]);
  const total = compteurs[filtres.onglet];
  const pages = Math.max(1, Math.ceil(total / TAILLE_PAGE));
  const page = Math.min(filtres.page, pages);
  const { data, error } =
    page === filtres.page
      ? lecture
      : await lirePage(supabase, filtres, mots, page);
  if (error) gererErreurChargement(error, `${CONTEXTE} – liste`);

  return {
    demandes: (data ?? []).map(versDemande),
    total,
    page,
    pages,
    compteurs,
    luA,
  };
}

// La demande du panneau, avec ses remboursements et les liens de ses photos.
// Une adresse périmée ou mal recopiée ne casse pas la page : le panneau dit
// que la demande est introuvable.
export async function chargerDemande(id: string): Promise<DemandeOuverte> {
  const supabase = await clientAdmin();
  const [reponseDemande, reponseRemboursements] = await Promise.all([
    supabase.from("demandes_devis").select(COLONNES).eq("id", id).maybeSingle(),
    supabase
      .from("remboursements_devis")
      .select("id, montant, created_at")
      .eq("demande_devis_id", id)
      .order("created_at", { ascending: false }),
  ]);

  const { data: rangee, error } = reponseDemande;
  // 22P02 : l'identifiant n'a pas la forme attendue
  if (error?.code === "22P02") return { etat: "introuvable" };
  if (error) return erreurDemande(id, error.message);
  if (!rangee) return { etat: "introuvable" };

  const { data: rangeesRemboursements, error: erreurRemboursements } =
    reponseRemboursements;
  if (erreurRemboursements)
    return erreurDemande(id, erreurRemboursements.message);

  const demande = versDemande(rangee);
  const [face, cote] = await Promise.all([
    lienPhoto(demande.photoFacePath),
    lienPhoto(demande.photoCotePath),
  ]);
  const remboursements: RemboursementDevis[] = (
    rangeesRemboursements ?? []
  ).map((remboursement) => ({
    id: remboursement.id,
    montant: remboursement.montant,
    createdAt: remboursement.created_at,
  }));
  return {
    etat: "trouvee",
    demande,
    remboursements,
    photos: { face, cote },
    limitePaiement: limiteDePaiement(demande),
  };
}

// Même règle que la page du devis côté client : passé ce délai après l'envoi,
// un devis non payé est refusé automatiquement
function limiteDePaiement(demande: DemandeAdmin) {
  if (demande.statut !== "devis_envoye" || !demande.devisEnvoyeAt) return null;
  const limite =
    Date.parse(demande.devisEnvoyeAt) +
    DELAI_REFUS_AUTOMATIQUE_JOURS * 86_400_000;
  return Number.isNaN(limite) ? null : limite;
}

function erreurDemande(id: string, message: string): DemandeOuverte {
  console.error(`${CONTEXTE} – demande ${id} :`, message);
  return { etat: "erreur" };
}

// Une photo sans lien n'empêche pas d'ouvrir la demande : le panneau propose
// de réessayer
async function lienPhoto(chemin: DemandeAdmin["photoFacePath"]) {
  if (!chemin) return null;
  try {
    const resultat = await genererUrlPhotoDevis(chemin);
    return resultat.success ? (resultat.url ?? null) : null;
  } catch (erreur) {
    console.error(`${CONTEXTE} – photo ${chemin} :`, erreur);
    return null;
  }
}

function lirePage(
  supabase: Client,
  filtres: FiltresDemandes,
  mots: string[],
  page: number,
) {
  const statut = ONGLETS.find(
    (onglet) => onglet.code === filtres.onglet,
  )?.statut;
  // Files de travail : la plus ancienne en haut, c'est elle qui attend depuis
  // le plus longtemps
  const croissant = estFileDeTravail(filtres.onglet);
  const debut = (page - 1) * TAILLE_PAGE;

  let requete = supabase.from("demandes_devis").select(COLONNES);
  if (statut) requete = requete.eq("statut", statut);
  return avecRecherche(requete, mots)
    .order("created_at", { ascending: croissant })
    .order("id", { ascending: croissant })
    .range(debut, debut + TAILLE_PAGE - 1);
}

async function compterParOnglet(supabase: Client, mots: string[]) {
  const compteurs: Record<Onglet, number> = {
    "a-chiffrer": 0,
    "a-preparer": 0,
    envoyes: 0,
    pretes: 0,
    refusees: 0,
    remboursees: 0,
    toutes: 0,
  };
  await Promise.all(
    ONGLETS.map(async ({ code, statut }) => {
      let requete = supabase
        .from("demandes_devis")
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

// Chaque mot doit apparaître dans le nom, le prénom, l'e-mail ou le téléphone,
// ou être un numéro de demande
function avecRecherche<Requete extends { or(filtres: string): Requete }>(
  requete: Requete,
  mots: string[],
) {
  return mots.reduce(
    (suite, mot) =>
      suite.or(
        [
          ...CHAMPS_RECHERCHE.map((champ) => `${champ}.ilike.*${mot}*`),
          ...filtreNumeroCourt(mot),
        ].join(","),
      ),
    requete,
  );
}

// Une rangée de la table demandes_devis, telle que COLONNES la lit
type RangeeDemande = {
  id: DemandeAdmin["id"];
  prenom: DemandeAdmin["prenom"];
  nom: DemandeAdmin["nom"];
  email: DemandeAdmin["email"];
  telephone: DemandeAdmin["telephone"];
  photo_face_path: DemandeAdmin["photoFacePath"];
  photo_cote_path: DemandeAdmin["photoCotePath"];
  statut: DemandeAdmin["statut"];
  montant_devis: number | null;
  montant_rembourse: number | null;
  created_at: DemandeAdmin["createdAt"];
  devis_envoye_at: string | null;
};

// Toute nouvelle colonne doit être ajoutée ici ET dans COLONNES
function versDemande(rangee: RangeeDemande): DemandeAdmin {
  return {
    id: rangee.id,
    prenom: rangee.prenom,
    nom: rangee.nom,
    email: rangee.email,
    telephone: rangee.telephone,
    photoFacePath: rangee.photo_face_path,
    photoCotePath: rangee.photo_cote_path,
    statut: rangee.statut,
    montantDevis: rangee.montant_devis,
    montantRembourse: rangee.montant_rembourse ?? 0,
    createdAt: rangee.created_at,
    devisEnvoyeAt: rangee.devis_envoye_at,
  };
}
