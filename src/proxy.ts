import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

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
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // This is required to refresh the session token if expired
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;

  // Explicitly bypass auth checks for static assets (images, manifest, icons, etc.)
  const isStaticAsset = path.endsWith(".png") || 
                        path.endsWith(".jpg") || 
                        path.endsWith(".jpeg") || 
                        path.endsWith(".svg") || 
                        path.endsWith(".ico") || 
                        path.endsWith(".json");
                        
  if (isStaticAsset) {
    return supabaseResponse;
  }

  // Explicitly bypass auth checks for update-password page
  if (path.startsWith("/update-password")) {
    console.log(`[Middleware Check] Bypassing update-password path: ${path}`);
    return supabaseResponse;
  }

  // Define public auth-related routes
  const isAuthPage = path.startsWith("/login") || 
                     path.startsWith("/register") || 
                     path.startsWith("/auth") || 
                     path.startsWith("/forgot-password");

  console.log(`[Middleware Check] Path: ${path} | User: ${user ? user.email : "none"} | isAuthPage: ${isAuthPage}`);

  // Protect the dashboard/root page
  if (!user && !isAuthPage) {
    console.log(`[Middleware Redirect] Unauthenticated user on protected page. Redirecting ${path} to /login`);
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // If user is logged in, redirect them away from auth pages to home page
  if (user && isAuthPage) {
    console.log(`[Middleware Redirect] Authenticated user on auth page. Redirecting ${path} to /`);
    const url = request.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, sitemap.xml, robots.txt (metadata files)
     */
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
