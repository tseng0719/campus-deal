import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { schoolAdminCanOpen } from "@/lib/roles";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const needsAdmin = pathname === "/admin" || pathname.startsWith("/admin/");
  const needsMerchant = pathname === "/merchant" || pathname.startsWith("/merchant/");
  const needsStudent = pathname === "/student" || pathname.startsWith("/student/");

  if ((needsAdmin || needsMerchant || needsStudent) && !user) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (user && (needsAdmin || needsMerchant || needsStudent)) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, university_id")
      .eq("id", user.id)
      .maybeSingle();

    const go = (path: string) => {
      const url = request.nextUrl.clone();
      url.pathname = path;
      url.search = "";
      const response = NextResponse.redirect(url);
      supabaseResponse.cookies.getAll().forEach((cookie) => response.cookies.set(cookie));
      return response;
    };

    if (needsAdmin && profile?.role !== "admin") return go("/");
    if (needsAdmin && profile?.university_id && !schoolAdminCanOpen(pathname)) return go("/admin");
    if (needsMerchant && profile?.role !== "merchant") return go("/");
    if (needsStudent && profile?.role === "admin") return go("/admin");
    if (needsStudent && profile?.role === "merchant") return go("/merchant");
  }

  return supabaseResponse;
}
