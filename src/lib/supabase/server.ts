import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// lectureSeule : la vérification d'une session terminée n'efface pas ses
// cookies. Dans une server action, cela rechargerait la page, et la saisie en
// cours serait perdue. Le proxy renouvelle la session à chaque requête.
export async function createClient({ lectureSeule = false } = {}) {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          if (lectureSeule) return;
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Le `setAll` a été appelé depuis un Server Component.
            // Ignorable si le proxy rafraîchit déjà les sessions utilisateur.
          }
        },
      },
    },
  );
}
