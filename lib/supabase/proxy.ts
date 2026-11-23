import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { isAdminEmail } from "@/lib/admin-access";
import {
  isSupabaseConfigured,
  supabaseAnonKey,
  supabaseUrl,
} from "@/lib/supabase/env";

function redirectTo(
  request: NextRequest,
  response: NextResponse,
  pathname: string,
  search?: Record<string, string>,
) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = "";
  if (search) {
    for (const [key, value] of Object.entries(search)) {
      url.searchParams.set(key, value);
    }
  }
  const redirect = NextResponse.redirect(url);
  response.cookies.getAll().forEach((cookie) => {
    redirect.cookies.set(cookie.name, cookie.value);
  });
  return redirect;
}

/** Optimistic admin gate. Pages and actions still call requireAdmin(). */
export async function updateAdminSession(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isLogin = pathname === "/admin/login";
  let response = NextResponse.next({ request });

  if (!isSupabaseConfigured()) {
    if (isLogin) return response;
    return redirectTo(request, response, "/admin/login");
  }

  const supabase = createServerClient(supabaseUrl(), supabaseAnonKey(), {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  const { data } = await supabase.auth.getUser();
  const allowed = isAdminEmail(data.user?.email);

  if (!isLogin && !allowed) {
    return redirectTo(
      request,
      response,
      "/admin/login",
      data.user ? { error: "forbidden" } : undefined,
    );
  }

  if (isLogin && allowed) {
    return redirectTo(request, response, "/admin");
  }

  return response;
}
