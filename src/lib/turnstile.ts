// Pas de "use server" ici : tout ce qu'un fichier "use server" exporte est appelable
// depuis Internet. Ces fonctions ne doivent être appelables que par notre code serveur,
// sinon un robot pourrait se poser lui-même le cookie « humain ».
import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const NOM_COOKIE = "humain_devis";
const DUREE_SECONDES = 10 * 60;

function signer(expiration: number): string {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) throw new Error("TURNSTILE_SECRET_KEY manquante");
  return createHmac("sha256", secret)
    .update(`${NOM_COOKIE}:${expiration}`)
    .digest("hex");
}

// Demande à Cloudflare si le jeton du widget est valide (un jeton ne sert qu'une fois).
export async function verifierJetonTurnstile(jeton: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret || !jeton) return false;

  try {
    const reponse = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        body: new URLSearchParams({ secret, response: jeton }),
        signal: AbortSignal.timeout(5000),
      },
    );
    const resultat = await reponse.json();
    return resultat.success === true;
  } catch (err) {
    console.error("Erreur vérification Turnstile:", err);
    return false;
  }
}

// Pose un cookie signé, valable 10 minutes, illisible par le JavaScript du navigateur.
export async function poserCookieHumain(): Promise<void> {
  const expiration = Math.floor(Date.now() / 1000) + DUREE_SECONDES;
  (await cookies()).set(NOM_COOKIE, `${expiration}.${signer(expiration)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DUREE_SECONDES,
  });
}

// Le cookie est-il présent, non expiré, et signé par nous ?
export async function estHumainVerifie(): Promise<boolean> {
  if (!process.env.TURNSTILE_SECRET_KEY) return false;

  const valeur = (await cookies()).get(NOM_COOKIE)?.value;
  if (!valeur) return false;

  const [texteExpiration, signature] = valeur.split(".");
  const expiration = Number(texteExpiration);
  if (!expiration || !signature || expiration < Math.floor(Date.now() / 1000)) {
    return false;
  }

  const attendue = Buffer.from(signer(expiration));
  const recue = Buffer.from(signature);
  return attendue.length === recue.length && timingSafeEqual(attendue, recue);
}
