"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { formaterPrix } from "@/lib/catalogue/formaterPrix";
import { normaliserTelephone } from "@/lib/commandes/coordonnees";
import { alerterDemandeDevis } from "@/lib/email/alertesBoutique";
import {
  envoyerEmailClePrete,
  envoyerEmailDemandeRecue,
  envoyerEmailDevis,
} from "@/lib/email/devis";
import { envoyerEmailRemboursement } from "@/lib/email/remboursement";
import { stripe } from "@/lib/stripe";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { SESSION_EXPIREE } from "@/lib/admin/messages";
import { verifierAdmin } from "@/lib/admin/verifierAdmin";
import {
  verifierJetonTurnstile,
  poserCookieHumain,
  estHumainVerifie,
} from "@/lib/turnstile";
import { TAILLE_MAX_MO, TAILLE_MAX_OCTETS } from "@/lib/fichiers/limites";
import { arrondirAuCentime, estMontantValide } from "@/lib/validation";

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
};

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;
// Nos chemins de photos ont toujours la forme « uuid.jpg » ou « uuid.png »
const CHEMIN_PHOTO_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png)$/;

// Détecte le vrai type d'une image d'après ses premiers octets (sa « signature »),
// car fichier.type et fichier.name sont déclarés par le navigateur, donc falsifiables.
async function detecterTypeImage(
  fichier: File,
): Promise<"image/jpeg" | "image/png" | null> {
  const octets = new Uint8Array(await fichier.slice(0, 8).arrayBuffer());

  if (octets[0] === 0xff && octets[1] === 0xd8 && octets[2] === 0xff) {
    return "image/jpeg";
  }

  const signaturePng = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (signaturePng.every((valeur, i) => octets[i] === valeur)) {
    return "image/png";
  }

  return null;
}

// Appelée par le formulaire avec le jeton du widget Turnstile.
// Si Cloudflare le valide, on pose le cookie « humain » (10 min) exigé par les actions ci-dessous.
export async function verifierHumain(jeton: string) {
  // Les arguments d'une Server Action viennent du navigateur : on ne suppose rien sur leur type.
  if (typeof jeton !== "string" || jeton.length === 0 || jeton.length > 2048) {
    return {
      success: false,
      message:
        "La vérification anti-robot a échoué. Rechargez la page et réessayez.",
    };
  }

  const valide = await verifierJetonTurnstile(jeton);
  if (!valide) {
    return {
      success: false,
      message:
        "La vérification anti-robot a échoué. Rechargez la page et réessayez.",
    };
  }

  await poserCookieHumain();
  return { success: true };
}

export async function uploaderPhotoDevis(fichier: File) {
  if (!(await estHumainVerifie())) {
    return {
      success: false,
      message:
        "Vérification anti-robot requise. Rechargez la page et réessayez.",
    };
  }

  if (!(fichier instanceof File)) {
    return { success: false, message: "Fichier invalide." };
  }

  if (fichier.size > TAILLE_MAX_OCTETS) {
    return {
      success: false,
      message: `Le fichier dépasse la taille maximale de ${TAILLE_MAX_MO} Mo.`,
    };
  }

  const typeReel = await detecterTypeImage(fichier);
  if (!typeReel) {
    return {
      success: false,
      message: "Type de fichier non autorisé (JPEG ou PNG uniquement).",
    };
  }

  const supabaseAdmin = createAdminClient();
  const chemin = `${crypto.randomUUID()}.${EXTENSIONS[typeReel]}`;

  // On ré-emballe les octets avec le type DÉTECTÉ : un File embarque le type
  // déclaré par le navigateur, qui peut être faux.
  const contenu = new Blob([fichier], { type: typeReel });

  const { error } = await supabaseAdmin.storage
    .from("demandes-devis-photos")
    .upload(chemin, contenu, { contentType: typeReel });

  if (error) {
    console.error("Erreur upload photo devis:", error);
    return { success: false, message: "Erreur lors de l'envoi de la photo." };
  }

  return { success: true, chemin };
}

type NouvelleDemande = {
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  photoFacePath: string;
  photoCotePath: string;
  siteWeb?: string; // champ piège (honeypot) : doit rester vide
};

export async function creerDemandeDevis(input: NouvelleDemande) {
  // Honeypot : seul un robot remplit ce champ caché. On fait semblant de réussir.
  if (input.siteWeb) {
    return { success: true };
  }

  if (!(await estHumainVerifie())) {
    return { success: false };
  }

  // Les arguments viennent du navigateur : on vérifie leur type avant d'appeler .trim()
  const champsTexte = [
    input.nom,
    input.prenom,
    input.email,
    input.telephone,
    input.photoFacePath,
    input.photoCotePath,
  ];
  if (!champsTexte.every((champ) => typeof champ === "string")) {
    return { success: false };
  }

  const nom = input.nom.trim();
  const prenom = input.prenom.trim();
  const email = input.email.trim();
  // Même forme que pour les commandes : « +33 6 12 34 56 78 »
  const telephone = normaliserTelephone(input.telephone);

  const champsValides =
    nom.length > 0 &&
    nom.length <= 100 &&
    prenom.length > 0 &&
    prenom.length <= 100 &&
    email.length <= 200 &&
    EMAIL_REGEX.test(email) &&
    telephone !== null &&
    telephone.length <= 30 &&
    CHEMIN_PHOTO_REGEX.test(input.photoFacePath) &&
    CHEMIN_PHOTO_REGEX.test(input.photoCotePath);

  if (!champsValides) {
    return {
      success: false,
      message:
        "Merci de vérifier vos informations (email valide, champs remplis).",
    };
  }

  const supabaseAdmin = createAdminClient();

  const { data: demande, error } = await supabaseAdmin
    .from("demandes_devis")
    .insert({
      nom,
      prenom,
      email,
      telephone,
      photo_face_path: input.photoFacePath,
      photo_cote_path: input.photoCotePath,
      statut: "nouvelle",
    })
    .select()
    .single();

  if (error) {
    console.error("Erreur création demande devis:", error);
    return { success: false };
  }

  // Après la réponse : le client n'attend pas l'envoi des e-mails. Si l'un
  // échoue, Next.js écrit l'erreur dans les journaux.
  after(() => alerterDemandeDevis(demande));
  after(() => envoyerEmailDemandeRecue(demande));

  return { success: true };
}

export async function genererUrlPhotoDevis(chemin: string) {
  const supabaseAdmin = createAdminClient();

  if (!(await verifierAdmin())) {
    return { success: false as const };
  }

  const { data, error } = await supabaseAdmin.storage
    .from("demandes-devis-photos")
    .createSignedUrl(chemin, 60);

  if (error || !data) {
    return { success: false as const };
  }

  return { success: true as const, url: data.signedUrl };
}

export async function envoyerDevis(demandeId: string, montant: number) {
  const supabaseAdmin = createAdminClient();

  if (!(await verifierAdmin())) {
    return { success: false, message: SESSION_EXPIREE };
  }

  if (!estMontantValide(montant)) {
    return { success: false, message: "Montant invalide." };
  }

  const { data: demande, error: erreurFetch } = await supabaseAdmin
    .from("demandes_devis")
    .select("id, statut")
    .eq("id", demandeId)
    .maybeSingle();

  if (erreurFetch) {
    console.error("Erreur lecture demande avant envoi du devis:", erreurFetch);
    return { success: false, message: "Erreur technique, veuillez réessayer." };
  }
  if (!demande) {
    return { success: false, message: "Demande introuvable." };
  }

  if (demande.statut !== "nouvelle") {
    return { success: false, message: "Cette demande a déjà été traitée." };
  }

  // La mise à jour ne passe que si la demande est encore « nouvelle » : si deux
  // appels arrivent en même temps, la base n'en laisse réussir qu'un seul.
  const { data: misesAJour, error: erreurUpdate } = await supabaseAdmin
    .from("demandes_devis")
    .update({
      statut: "devis_envoye",
      montant_devis: montant,
      devis_envoye_at: new Date().toISOString(),
    })
    .eq("id", demandeId)
    .eq("statut", "nouvelle")
    .select();

  if (erreurUpdate) {
    console.error("Erreur mise à jour devis:", erreurUpdate);
    return { success: false, message: "Impossible d'enregistrer le devis." };
  }

  // Aucune ligne modifiée : un autre appel a déjà traité cette demande
  if (!misesAJour || misesAJour.length === 0) {
    return { success: false, message: "Cette demande a déjà été traitée." };
  }

  const siteUrl = process.env.SITE_URL ?? "http://localhost:3000";

  try {
    await envoyerEmailDevis(misesAJour[0], `${siteUrl}/devis/${demande.id}`);
  } catch (err) {
    console.error("Erreur envoi email devis:", err);
    return {
      success: true,
      message:
        "Devis enregistré, mais l'e-mail n'est pas parti : rouvrez la demande pour copier le lien du devis, puis envoyez-le au client.",
    };
  }

  return { success: true };
}

export async function creerSessionPaiementDevis(demandeId: string) {
  const supabaseAdmin = createAdminClient();

  const { data: demande, error } = await supabaseAdmin
    .from("demandes_devis")
    .select("id, prenom, email, montant_devis, statut")
    .eq("id", demandeId)
    .single();

  if (error || !demande) {
    throw new Error("Demande introuvable.");
  }

  if (demande.statut !== "devis_envoye" || !demande.montant_devis) {
    throw new Error("Ce devis n'est plus disponible pour paiement.");
  }

  const siteUrl = process.env.SITE_URL ?? "http://localhost:3000";

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    customer_email: demande.email,
    metadata: {
      demande_devis_id: demande.id,
    },
    expires_at: Math.floor(Date.now() / 1000) + 60 * 60,
    line_items: [
      {
        price_data: {
          currency: "eur",
          product_data: {
            name: "Clé classique — devis",
          },
          unit_amount: Math.round(demande.montant_devis * 100),
        },
        quantity: 1,
      },
    ],
    success_url: `${siteUrl}/devis/${demande.id}/succes`,
    cancel_url: `${siteUrl}/devis/${demande.id}`,
  });

  if (!session.url) {
    throw new Error("Impossible de créer la session de paiement.");
  }

  redirect(session.url);
}

export async function refuserDevis(demandeId: string) {
  const supabaseAdmin = createAdminClient();

  const { error } = await supabaseAdmin
    .from("demandes_devis")
    .update({ statut: "refusee" })
    .eq("id", demandeId)
    .eq("statut", "devis_envoye");

  if (error) {
    return { success: false };
  }

  return { success: true };
}

export async function marquerDevisPret(demandeId: string) {
  const supabaseAdmin = createAdminClient();

  if (!(await verifierAdmin())) {
    return { success: false, message: SESSION_EXPIREE };
  }

  const { data: demande, error } = await supabaseAdmin
    .from("demandes_devis")
    .update({ statut: "prete" })
    .eq("id", demandeId)
    .eq("statut", "payee")
    .select()
    .single();

  if (error || !demande) {
    return {
      success: false,
      message: "Impossible de mettre à jour cette demande.",
    };
  }

  try {
    await envoyerEmailClePrete(demande);
  } catch (err) {
    console.error("Erreur envoi email demande prête:", err);
    return {
      success: true,
      message:
        "Clé marquée comme prête, mais l'e-mail n'est pas parti : prévenez le client par téléphone.",
    };
  }

  return { success: true };
}

export async function rembourserDevis(demandeId: string, montant: number) {
  const supabaseAdmin = createAdminClient();

  if (!(await verifierAdmin())) {
    return { success: false, message: SESSION_EXPIREE };
  }

  const { data: demande, error: erreurFetch } = await supabaseAdmin
    .from("demandes_devis")
    .select(
      "id, prenom, email, montant_devis, montant_rembourse, stripe_payment_intent_id, statut",
    )
    .eq("id", demandeId)
    .maybeSingle();

  if (erreurFetch) {
    console.error("Erreur lecture demande avant remboursement:", erreurFetch);
    return { success: false, message: "Erreur technique, veuillez réessayer." };
  }
  if (!demande) {
    return { success: false, message: "Demande introuvable." };
  }

  if (!demande.stripe_payment_intent_id) {
    return {
      success: false,
      message: "Aucun paiement associé à cette demande.",
    };
  }

  const dejaRembourse = demande.montant_rembourse ?? 0;
  const resteRemboursable = arrondirAuCentime(
    demande.montant_devis - dejaRembourse,
  );

  if (!estMontantValide(montant) || montant > resteRemboursable) {
    return {
      success: false,
      message: `Montant invalide (maximum remboursable : ${formaterPrix(resteRemboursable)}).`,
    };
  }

  const montantCentimes = Math.round(montant * 100);
  const dejaRembourseCentimes = Math.round(dejaRembourse * 100);

  // Clé d'idempotence : deux appels identiques (double clic) ne créent qu'UN remboursement.
  // Elle change dès qu'un remboursement est enregistré, car « déjà remboursé » augmente.
  const cleIdempotence = `remboursement-devis-${demandeId}-${dejaRembourseCentimes}-${montantCentimes}`;

  let refund;
  try {
    refund = await stripe.refunds.create(
      {
        payment_intent: demande.stripe_payment_intent_id,
        amount: montantCentimes,
      },
      { idempotencyKey: cleIdempotence },
    );
  } catch (err) {
    console.error("Erreur remboursement Stripe:", err);
    return { success: false, message: "Le remboursement Stripe a échoué." };
  }

  const nouveauMontantRembourse = arrondirAuCentime(dejaRembourse + montant);
  const remboursementTotal = nouveauMontantRembourse >= demande.montant_devis;

  const { error: erreurHistorique } = await supabaseAdmin
    .from("remboursements_devis")
    .insert({
      demande_devis_id: demandeId,
      montant,
      stripe_refund_id: refund.id,
    });

  // 23505 = doublon : cet identifiant Stripe est déjà enregistré (double clic,
  // ou Stripe qui rejoue le même remboursement). C'est normal, pas une erreur.
  if (erreurHistorique && erreurHistorique.code !== "23505") {
    console.error(
      "Erreur enregistrement remboursement devis:",
      erreurHistorique,
    );
  }

  // Un doublon a déjà eu son e-mail
  if (erreurHistorique?.code !== "23505") {
    after(() =>
      envoyerEmailRemboursement({ achat: demande, type: "demande", montant }),
    );
  }

  const { error: erreurUpdate } = await supabaseAdmin
    .from("demandes_devis")
    .update({
      montant_rembourse: nouveauMontantRembourse,
      statut: remboursementTotal ? "remboursee" : demande.statut,
    })
    .eq("id", demandeId);

  if (erreurUpdate) {
    console.error("Erreur mise à jour après remboursement:", erreurUpdate);
  }

  return { success: true, montant, remboursementTotal, refundId: refund.id };
}
