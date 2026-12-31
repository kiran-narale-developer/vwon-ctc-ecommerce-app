import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";
import { getSupabasePublicEnv } from "@/lib/supabase/env";

const PUBLIC_PAGE_PATHS = new Set(["/login", "/unauthorized", "/forbidden"]);

function isPublicPath(pathname) {
  if (PUBLIC_PAGE_PATHS.has(pathname)) {
    return true;
  }

  if (pathname.startsWith("/api/v1/auth/login") || pathname === "/api/health") {
    return true;
  }

  return false;
}

function copyCookies(fromResponse, toResponse) {
  fromResponse.cookies.getAll().forEach((cookie) => {
    toResponse.cookies.set(cookie);
  });
  return toResponse;
}

export async function updateSession(request) {
  const env = getSupabasePublicEnv();
  let supabaseResponse = NextResponse.next({ request });

  if (!env) {
    return supabaseResponse;
  }

  const supabase = createServerClient(env.url, env.publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          supabaseResponse.cookies.set(name, value, options);
        });
        Object.entries(headers).forEach(([key, value]) => {
          supabaseResponse.headers.set(key, value);
        });
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const isAuthenticated = Boolean(data?.claims?.sub);
  const { pathname } = request.nextUrl;

  if (!isAuthenticated && pathname.startsWith("/api/")) {
    if (isPublicPath(pathname)) {
      return supabaseResponse;
    }

    return copyCookies(
      supabaseResponse,
      NextResponse.json(
        {
          error: {
            code: "AUTH_REQUIRED",
            message: "Authentication is required.",
          },
        },
        { status: 401 },
      ),
    );
  }

  if (!isAuthenticated && !isPublicPath(pathname)) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    return copyCookies(supabaseResponse, NextResponse.redirect(loginUrl));
  }

  if (isAuthenticated && (pathname === "/login" || pathname === "/")) {
    const productsUrl = request.nextUrl.clone();
    productsUrl.pathname = "/products";
    productsUrl.search = "";
    return copyCookies(supabaseResponse, NextResponse.redirect(productsUrl));
  }

  if (!isAuthenticated && pathname === "/") {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    return copyCookies(supabaseResponse, NextResponse.redirect(loginUrl));
  }

  supabaseResponse.headers.set("Cache-Control", "private, no-store");
  return supabaseResponse;
}
