import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { adminHref, normalizeRole, portalHome, schoolAdminCanOpen, SUPER_ADMIN_HOME, UNIVERSITY_ADMIN_HOME, withinPath } from "@/lib/roles";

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
  const needsAdmin = withinPath(pathname, UNIVERSITY_ADMIN_HOME);
  const needsSuperAdmin = withinPath(pathname, SUPER_ADMIN_HOME);
  const needsMerchant = withinPath(pathname, "/merchant");
  const needsStudent = withinPath(pathname, "/student");
  const guarded = needsAdmin || needsSuperAdmin || needsMerchant || needsStudent;

  if (guarded && !user) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (user && guarded) {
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

    const role = normalizeRole(profile?.role, profile?.university_id);

    if (needsSuperAdmin) {
      if (role !== "super_admin") return go(role === "university_admin" ? UNIVERSITY_ADMIN_HOME : "/");
      const url = request.nextUrl.clone();
      url.pathname = UNIVERSITY_ADMIN_HOME + pathname.slice(SUPER_ADMIN_HOME.length);
      const response = NextResponse.rewrite(url, { request });
      supabaseResponse.cookies.getAll().forEach((cookie) => response.cookies.set(cookie));
      return response;
    }
    if (needsAdmin) {
      if (role === "super_admin") {
        const url = request.nextUrl.clone();
        url.pathname = adminHref(pathname, true);
        const response = NextResponse.redirect(url);
        supabaseResponse.cookies.getAll().forEach((cookie) => response.cookies.set(cookie));
        return response;
      }
      if (role !== "university_admin") return go("/");
      if (!schoolAdminCanOpen(pathname)) return go(UNIVERSITY_ADMIN_HOME);
    }
    if (needsMerchant && role !== "merchant") return go("/");
    if (needsStudent && role && role !== "student") return go(portalHome(role));
  }

  return supabaseResponse;
}
