import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  if (
    process.env.MAINTENANCE_MODE === "true" &&
    !request.nextUrl.pathname.startsWith("/maintenance")
  ) {
    const url = request.nextUrl.clone();
    url.pathname = "/maintenance";
    return NextResponse.redirect(url);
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

  if (
    !user &&
    request.nextUrl.pathname.startsWith("/admin") &&
    !request.nextUrl.pathname.startsWith("/admin/login")
  ) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    return NextResponse.redirect(url);
  }

  if (
    request.nextUrl.pathname.startsWith("/catalogue-ford") &&
    !request.nextUrl.pathname.startsWith("/catalogue-ford/login") &&
    !request.nextUrl.pathname.startsWith("/catalogue-ford/creer-mot-de-passe")
  ) {
    if (!user) {
      const url = request.nextUrl.clone();
      url.pathname = "/catalogue-ford/login";
      return NextResponse.redirect(url);
    }

    const { data: client } = await supabase
      .from("clients")
      .select("id, types_client")
      .eq("auth_user_id", user.sub)
      .eq("actif", true)
      .maybeSingle();

    if (!client) {
      const url = request.nextUrl.clone();
      url.pathname = "/catalogue-ford/login";
      return NextResponse.redirect(url);
    }

    if (!client.types_client?.includes("FORD")) {
      const url = request.nextUrl.clone();
      url.pathname = "/catalogue-ford/login";
      url.searchParams.set("erreur", "acces_refuse");
      return NextResponse.redirect(url);
    }
  }
  return supabaseResponse;
}
