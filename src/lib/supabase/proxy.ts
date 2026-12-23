import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { estAdmin } from "@/lib/admin/estAdmin";

// Maintenance : chaque adresse garde son URL et affiche la page /maintenance
// avec le code 503 (indisponible pour le moment). Google comprend que la
// coupure est temporaire et revient au bout du délai de Retry-After (1 h).
async function reponseMaintenance(request: NextRequest) {
  try {
    const page = await fetch(new URL("/maintenance", request.url));
    if (page.ok) {
      return new NextResponse(page.body, {
        status: 503,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Retry-After": "3600",
          "Cache-Control": "no-store",
        },
      });
    }
  } catch {
    // Page injoignable : on revient à la redirection
  }
  const url = request.nextUrl.clone();
  url.pathname = "/maintenance";
  return NextResponse.redirect(url);
}

export async function updateSession(request: NextRequest) {
  if (
    process.env.MAINTENANCE_MODE === "true" &&
    !request.nextUrl.pathname.startsWith("/maintenance") &&
    request.nextUrl.pathname !== "/robots.txt"
  ) {
    return reponseMaintenance(request);
  }

  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  const { data } = await supabase.auth.getClaims();

  const user = data?.claims;

  const chemin = request.nextUrl.pathname;
  const estPageAdmin =
    chemin.startsWith("/admin") && !chemin.startsWith("/admin/login");

  if (estPageAdmin && !estAdmin(user?.app_metadata)) {
    // Une server action vérifie elle-même le rôle, et répond « session
    // expirée ». Redirigée vers la connexion, elle échouerait avec un message
    // de réseau. Réponse neuve, sans les cookies effacés : ils feraient
    // recharger la page, et la saisie en cours serait perdue.
    if (request.method === "POST" && request.headers.has("next-action")) {
      return NextResponse.next({ request });
    }

    const url = request.nextUrl.clone();
    // La page demandée, où revenir après la connexion
    url.search = "";
    url.searchParams.set("redirect", chemin + request.nextUrl.search);
    url.pathname = "/admin/login";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
