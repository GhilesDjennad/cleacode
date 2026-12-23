"use server";

import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { SESSION_EXPIREE } from "@/lib/admin/messages";
import { verifierAdmin } from "@/lib/admin/verifierAdmin";
import { estClientActif } from "@/lib/acces-pro/estClientActif";
import {
  BUCKET_JUSTIFICATIFS,
  cheminsJustificatifs,
} from "@/lib/commandes/justificatifs";
import type { JustificatifsLigneCommande } from "@/lib/types/commande";
import { redirect } from "next/navigation";
import type { PrixLigne } from "@/lib/catalogue/cartLignes";
import { DOSSIER_ALTERNATIF } from "@/lib/catalogue/dossierAlternatif";
import { formaterPrix } from "@/lib/catalogue/formaterPrix";
import { estHumainVerifie } from "@/lib/turnstile";
import { TAILLE_MAX_MO, TAILLE_MAX_OCTETS } from "@/lib/fichiers/limites";

// ---------------------------------------------------------------
// Commande boutique : tout ce qui vient du navigateur est NON FIABLE.
// On ne garde que la référence, la quantité et les justificatifs ;
// prix, libellé, supplément et total sont recalculés depuis la base.
// ---------------------------------------------------------------

const MAX_LIGNES = 20;
const MAX_QUANTITE = 50;

const MSG_PANIER =
  "Votre panier n'est plus valide. Veuillez le vérifier et réessayer.";
const MSG_INDISPONIBLE =
  "Un article de votre panier n'est plus disponible. Veuillez le retirer et réessayer.";
const MSG_COORDONNEES =
  "Vos coordonnées ne sont pas valides. Veuillez les vérifier.";
const MSG_ROBOT =
  "Vérification anti-robot requise. Rechargez la page et réessayez.";
const MSG_ECHEC_PAIEMENT =
  "Impossible de lancer le paiement. Veuillez réessayer.";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TELEPHONE_REGEX = /^[+0-9 .()-]{6,30}$/;
const CODE_POSTAL_REGEX = /^[0-9A-Za-z -]{3,10}$/;
const CHEMIN_JUSTIFICATIF_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|pdf)$/;
const ID_DOCUMENT_REGEX = /^[A-Za-z0-9_-]{1,50}$/;

// Mêmes textes que dans FicheCleClient (colonne "prerequis")
const PREREQUIS_CARTE = "FOURNIR CARTE OU JUSTIFICATIFS";
const PREREQUIS_SUPPLEMENT = "SI PERTE CARTE = RENOUVELLEMENT PAYANT";
const PREREQUIS_NUMERO_CLE = "FOURNIR LE N° DE CLE";

const MSG_JUSTIFICATIFS =
  "Il manque des informations ou des documents pour l'une de vos clés. Veuillez la remettre au panier en joignant les pièces demandées.";

type Coordonnees = {
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  rue: string;
  codePostal: string;
  ville: string;
};

type LigneEntrante = {
  reference: string;
  quantite: number;
  justificatifs?: JustificatifsLigneCommande;
};

type ResultatPaiement = {
  success: false;
  message: string;
  // Seulement si le total vu par le client n'est plus le bon : les prix à
  // jour, dans l'ordre des lignes reçues
  prix?: PrixLigne[];
};

class ErreurCommande extends Error {}

function refuser(message: string): never {
  throw new ErreurCommande(message);
}

function texte(
  valeur: unknown,
  min: number,
  max: number,
  message: string,
  format?: RegExp,
): string {
  if (typeof valeur !== "string") refuser(message);
  const nettoye = valeur.trim();
  if (nettoye.length < min || nettoye.length > max) refuser(message);
  if (/\p{Cc}/u.test(nettoye)) refuser(message); // caractères de contrôle
  if (format && !format.test(nettoye)) refuser(message);
  return nettoye;
}

function chemin(valeur: unknown): string {
  return texte(valeur, 1, 120, MSG_PANIER, CHEMIN_JUSTIFICATIF_REGEX);
}

function validerCoordonnees(brut: unknown): Coordonnees {
  if (typeof brut !== "object" || brut === null) refuser(MSG_COORDONNEES);
  const c = brut as Record<string, unknown>;
  return {
    nom: texte(c.nom, 1, 100, MSG_COORDONNEES),
    prenom: texte(c.prenom, 1, 100, MSG_COORDONNEES),
    email: texte(c.email, 3, 254, MSG_COORDONNEES, EMAIL_REGEX),
    telephone: texte(c.telephone, 6, 30, MSG_COORDONNEES, TELEPHONE_REGEX),
    rue: texte(c.rue, 1, 200, MSG_COORDONNEES),
    codePostal: texte(c.codePostal, 3, 10, MSG_COORDONNEES, CODE_POSTAL_REGEX),
    ville: texte(c.ville, 1, 100, MSG_COORDONNEES),
  };
}

function validerJustificatifs(
  brut: unknown,
): JustificatifsLigneCommande | undefined {
  if (brut === undefined || brut === null) return undefined;
  if (typeof brut !== "object") refuser(MSG_PANIER);
  const j = brut as Record<string, unknown>;

  const aCarte =
    typeof j.aCarte === "boolean"
      ? j.aCarte
      : j.aCarte === null || j.aCarte === undefined
        ? null
        : refuser(MSG_PANIER);

  const resultat: JustificatifsLigneCommande = { aCarte };

  if (j.numeroCle !== undefined && j.numeroCle !== null) {
    resultat.numeroCle = texte(j.numeroCle, 1, 100, MSG_PANIER);
  }

  if (j.fichierCartePath !== undefined && j.fichierCartePath !== null) {
    resultat.fichierCartePath = chemin(j.fichierCartePath);
  }

  if (j.fichiersPaths !== undefined && j.fichiersPaths !== null) {
    if (typeof j.fichiersPaths !== "object" || Array.isArray(j.fichiersPaths)) {
      refuser(MSG_PANIER);
    }
    const entrees = Object.entries(j.fichiersPaths as Record<string, unknown>);
    if (entrees.length > 10) refuser(MSG_PANIER);
    resultat.fichiersPaths = Object.fromEntries(
      entrees.map(([idDoc, valeur]) => [
        texte(idDoc, 1, 50, MSG_PANIER, ID_DOCUMENT_REGEX),
        chemin(valeur),
      ]),
    );
  }

  return resultat;
}

function validerLignes(brut: unknown): LigneEntrante[] {
  if (!Array.isArray(brut) || brut.length === 0 || brut.length > MAX_LIGNES) {
    refuser(MSG_PANIER);
  }

  return brut.map((element: unknown) => {
    if (typeof element !== "object" || element === null) refuser(MSG_PANIER);
    const l = element as Record<string, unknown>;

    const reference = texte(l.reference, 1, 100, MSG_PANIER);

    if (
      typeof l.quantite !== "number" ||
      !Number.isInteger(l.quantite) ||
      l.quantite < 1 ||
      l.quantite > MAX_QUANTITE
    ) {
      refuser(MSG_PANIER);
    }

    return {
      reference,
      quantite: l.quantite,
      justificatifs: validerJustificatifs(l.justificatifs),
    };
  });
}

// Reconstruit les justificatifs À PARTIR DES RÈGLES de la clé (colonne
// "prerequis") : on garde seulement ce qui est exigé, et tout ce qui est
// exigé doit être présent. Ce qui dépasse est simplement ignoré.
function appliquerReglesJustificatifs(
  prerequis: string[],
  recus: JustificatifsLigneCommande | undefined,
  estPro: boolean,
): JustificatifsLigneCommande | undefined {
  const exigeNumero = prerequis.includes(PREREQUIS_NUMERO_CLE);
  const exigeCarte = prerequis.includes(PREREQUIS_CARTE);

  if (!exigeNumero && !exigeCarte) return undefined;

  const resultat: JustificatifsLigneCommande = { aCarte: null };

  if (exigeNumero) {
    const numero = recus?.numeroCle;
    if (!numero) refuser(MSG_JUSTIFICATIFS);
    resultat.numeroCle = numero;
  }

  if (exigeCarte) {
    const aCarte = recus?.aCarte;

    if (aCarte === true) {
      const fichierCarte = recus?.fichierCartePath;
      if (!fichierCarte) refuser(MSG_JUSTIFICATIFS);
      resultat.aCarte = true;
      resultat.fichierCartePath = fichierCarte;
    } else if (aCarte === false) {
      const fichiers = recus?.fichiersPaths ?? {};
      const exiges = DOSSIER_ALTERNATIF.filter(
        (doc) => !doc.proUniquement || estPro,
      );
      if (exiges.some((doc) => !fichiers[doc.id])) refuser(MSG_JUSTIFICATIFS);

      resultat.aCarte = false;
      resultat.fichiersPaths = Object.fromEntries(
        DOSSIER_ALTERNATIF.flatMap((doc) => {
          const cheminDoc = fichiers[doc.id];
          return cheminDoc ? [[doc.id, cheminDoc] as const] : [];
        }),
      );
    } else {
      refuser(MSG_JUSTIFICATIFS); // il faut choisir : carte ou pas carte
    }
  }

  return resultat;
}

export async function creerSessionPaiement(
  lignesBrutes: unknown,
  coordonneesBrutes: unknown,
  totalAffiche: unknown,
  champPiege?: unknown,
): Promise<ResultatPaiement> {
  let urlPaiement: string;

  try {
    // Champ piège rempli = robot : on s'arrête, sans rien créer ni expliquer
    if (champPiege) {
      refuser(MSG_ECHEC_PAIEMENT);
    }

    // Cookie signé posé par verifierHumain (jeton Turnstile validé)
    if (!(await estHumainVerifie())) {
      refuser(MSG_ROBOT);
    }

    const lignes = validerLignes(lignesBrutes);
    const coordonnees = validerCoordonnees(coordonneesBrutes);

    // 1. Relire les clés dans la base : c'est la base qui fait foi
    const supabaseAdmin = createAdminClient();
    const { data: cles, error: erreurCles } = await supabaseAdmin
      .from("cles_brevetees")
      .select(
        "reference, marque_principale, modele, prix, prix_pro, prerequis, supplement_sans_carte",
      )
      .in(
        "reference",
        lignes.map((l) => l.reference),
      );

    if (erreurCles || !cles) {
      throw new Error(
        `Lecture du catalogue impossible: ${erreurCles?.message}`,
      );
    }

    const clesParReference = new Map(cles.map((c) => [c.reference, c]));
    const estPro = await estClientActif();

    // 2. Calculer prix, supplément et total, en CENTIMES (entiers)
    let totalCentimes = 0;
    const lignesDb: Record<string, unknown>[] = [];
    const lignesStripe: Stripe.Checkout.SessionCreateParams.LineItem[] = [];
    const prix: PrixLigne[] = [];
    // Chaque document joint, et la clé qu'il concerne
    const documents = new Map<string, string>();
    // Nombre de lignes déjà vues pour chaque référence
    const rangs = new Map<string, number>();

    for (const ligne of lignes) {
      const cle = clesParReference.get(ligne.reference);
      if (!cle) refuser(MSG_INDISPONIBLE);

      const prixEuros =
        estPro && cle.prix_pro !== null ? cle.prix_pro : cle.prix;
      const prixCentimes = Math.round(Number(prixEuros) * 100);
      if (!Number.isFinite(prixCentimes) || prixCentimes <= 0) {
        refuser(MSG_INDISPONIBLE);
      }

      const prerequis: string[] = cle.prerequis ?? [];
      const justificatifs = appliquerReglesJustificatifs(
        prerequis,
        ligne.justificatifs,
        estPro,
      );
      const supplementDu =
        prerequis.includes(PREREQUIS_CARTE) &&
        prerequis.includes(PREREQUIS_SUPPLEMENT) &&
        justificatifs?.aCarte === false;
      const supplementCentimes = supplementDu
        ? Math.round(Number(cle.supplement_sans_carte ?? 0) * 100)
        : 0;
      if (!Number.isFinite(supplementCentimes) || supplementCentimes < 0) {
        console.error("Supplément invalide en base pour la clé", cle.reference);
        refuser(MSG_INDISPONIBLE);
      }

      const libelle = `${cle.marque_principale} ${cle.modele}`;

      totalCentimes += prixCentimes * ligne.quantite + supplementCentimes;
      prix.push({
        prixUnitaire: prixCentimes / 100,
        supplement: supplementCentimes / 100,
      });
      for (const cheminJoint of cheminsJustificatifs([{ justificatifs }])) {
        documents.set(cheminJoint, libelle);
      }

      // Identifiant unique dans la commande : les remboursements s'en servent.
      // « cle-C20AY1 », puis « cle-C20AY1#2 » pour une deuxième ligne de la
      // même clé, avec d'autres informations.
      const rang = (rangs.get(cle.reference) ?? 0) + 1;
      rangs.set(cle.reference, rang);
      lignesDb.push({
        type: "cle",
        id: `cle-${cle.reference}${rang > 1 ? `#${rang}` : ""}`,
        libelle,
        prix: prixCentimes / 100,
        quantite: ligne.quantite,
        ...(supplementCentimes > 0
          ? { supplement: supplementCentimes / 100 }
          : {}),
        ...(justificatifs ? { justificatifs } : {}),
      });

      lignesStripe.push({
        price_data: {
          currency: "eur",
          product_data: { name: libelle },
          unit_amount: prixCentimes,
        },
        quantity: ligne.quantite,
      });

      if (supplementCentimes > 0) {
        lignesStripe.push({
          price_data: {
            currency: "eur",
            product_data: {
              name: `Supplément sans carte de propriété - ${libelle}`,
            },
            unit_amount: supplementCentimes,
          },
          quantity: 1,
        });
      }
    }

    // 3. Les documents joints existent-ils encore ? Un vieux panier peut en
    // garder que le cron de nettoyage a supprimés : mieux vaut le dire avant
    // le paiement.
    if (documents.size > 0) {
      const { data: liens, error: erreurDocuments } =
        await supabaseAdmin.storage
          .from(BUCKET_JUSTIFICATIFS)
          .createSignedUrls([...documents.keys()], 60);
      if (erreurDocuments) {
        throw new Error(
          `Lecture des justificatifs impossible: ${erreurDocuments.message}`,
        );
      }
      const disparu = liens.find((lien) => lien.error);
      if (disparu) {
        const cle = documents.get(disparu.path ?? "") ?? "l'une de vos clés";
        refuser(
          `Les documents joints pour ${cle} ont expiré. Retirez cette clé du panier, puis ajoutez-la de nouveau avec ses documents.`,
        );
      }
    }

    // Le panier garde le prix du jour de l'ajout : si le client n'a pas vu
    // le total qu'on va facturer, on le lui montre avant de créer la commande.
    if (
      typeof totalAffiche !== "number" ||
      Math.round(totalAffiche * 100) !== totalCentimes
    ) {
      return {
        success: false,
        message: `Les prix ont changé depuis l'ajout au panier : le nouveau total est de ${formaterPrix(totalCentimes / 100)}. Si cela vous convient, relancez le paiement.`,
        prix,
      };
    }

    // 4. Créer la commande en base, statut "en_attente"
    const { data: commande, error: erreurCommande } = await supabaseAdmin
      .from("commandes")
      .insert({
        nom: coordonnees.nom,
        prenom: coordonnees.prenom,
        email: coordonnees.email,
        telephone: coordonnees.telephone,
        rue: coordonnees.rue,
        code_postal: coordonnees.codePostal,
        ville: coordonnees.ville,
        lignes: lignesDb,
        total: totalCentimes / 100,
        statut: "en_attente",
      })
      .select("id")
      .single();

    if (erreurCommande || !commande) {
      throw new Error(
        `Insertion commande impossible: ${erreurCommande?.message}`,
      );
    }

    // 5. Créer la session Stripe, avec l'id de la commande en metadata
    let session: Stripe.Checkout.Session;
    try {
      session = await stripe.checkout.sessions.create({
        mode: "payment",
        payment_method_types: ["card"],
        customer_email: coordonnees.email,
        metadata: { commande_id: commande.id },
        expires_at: Math.floor(Date.now() / 1000) + 60 * 60,
        line_items: lignesStripe,
        success_url: `${process.env.SITE_URL}/commande/succes?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.SITE_URL}/commande?annule=1`,
      });
    } catch (erreurStripe) {
      // Pas de session Stripe = pas d'événement "expired" plus tard :
      // on nettoie nous-mêmes la commande orpheline.
      await supabaseAdmin.from("commandes").delete().eq("id", commande.id);
      throw erreurStripe;
    }

    if (!session.url) {
      await supabaseAdmin.from("commandes").delete().eq("id", commande.id);
      throw new Error("Session Stripe sans URL.");
    }

    urlPaiement = session.url;
  } catch (erreur) {
    if (erreur instanceof ErreurCommande) {
      return { success: false, message: erreur.message };
    }
    console.error("Erreur création session de paiement:", erreur);
    return {
      success: false,
      message: MSG_ECHEC_PAIEMENT,
    };
  }

  // redirect() fonctionne en LANÇANT une exception spéciale : il doit
  // être hors du try/catch, sinon notre catch l'avalerait.
  redirect(urlPaiement);
}

export async function verifierUtilisationCleBrevetee(reference: string) {
  if (!(await verifierAdmin())) {
    throw new Error("Accès refusé.");
  }
  const supabaseAdmin = createAdminClient();
  // En base, l'id de la première ligne d'une clé est "cle-" + référence (voir
  // creerSessionPaiement)
  // lignes est une colonne jsonb : le filtre doit être passé en texte JSON
  // (un tableau JS serait converti en tableau PostgreSQL, ce qui échoue).
  const { count, error } = await supabaseAdmin
    .from("commandes")
    .select("id", { count: "exact", head: true })
    .contains("lignes", JSON.stringify([{ id: `cle-${reference}` }]));

  // Fail-closed : une erreur ne doit jamais se lire comme "0 commande"
  if (error || count === null) {
    console.error("Vérification de l'utilisation de la clé impossible:", error);
    throw new Error("Vérification de l'utilisation impossible.");
  }
  return count;
}

const BUCKET_PHOTOS_CLES = "cles-brevetees-photos";

export async function uploaderPhotoCleBrevetee(
  blob: Blob,
  referenceCle: string,
  ancienNomFichier?: string,
) {
  if (!(await verifierAdmin())) {
    return {
      success: false as const,
      message: SESSION_EXPIREE,
    };
  }

  // Le serveur ne fait jamais confiance au type déclaré : on vérifie que c'est
  // bien un fichier, non vide, et de taille raisonnable.
  if (
    !(blob instanceof Blob) ||
    blob.size === 0 ||
    blob.size > TAILLE_MAX_OCTETS
  ) {
    return {
      success: false as const,
      message: `La photo est invalide ou dépasse ${TAILLE_MAX_MO} Mo.`,
    };
  }

  const supabaseAdmin = createAdminClient();

  // Toujours un nom UNIQUE, même en cas de "remplacement" : évite le
  // cache navigateur/CDN qui réafficherait l'ancienne image si l'URL
  // ne changeait pas.
  const nomFichier = `${referenceCle}-${Date.now()}.jpg`;

  const { error } = await supabaseAdmin.storage
    .from(BUCKET_PHOTOS_CLES)
    .upload(nomFichier, blob, {
      contentType: "image/jpeg",
    });

  if (error) {
    console.error("Erreur upload photo clé brevetée:", error);
    return {
      success: false as const,
      message: "Erreur lors de l'envoi de la photo.",
    };
  }

  // Supprime l'ancien fichier une fois le nouveau confirmé, pour ne
  // laisser aucun fichier orphelin dans le bucket
  if (ancienNomFichier) {
    await supabaseAdmin.storage
      .from(BUCKET_PHOTOS_CLES)
      .remove([ancienNomFichier]);
  }

  return { success: true as const, chemin: nomFichier };
}
