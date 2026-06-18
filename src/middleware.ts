// src/middleware.ts
// Handles:
// 1. Clerk auth for /statera/* routes (except public pages)
// 2. Supabase auth session refresh for admin/other routes

import { NextResponse, type NextRequest } from 'next/server';
import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
import { createServerClient } from '@supabase/ssr';

// Routes that require Clerk sign-in
const isClerkProtected = createRouteMatcher([
  '/statera/dashboard(.*)',
  '/events/(.*)/dashboard(.*)',
  '/events/(.*)/register(.*)',
]);

// Check if route is a Clerk-handled route (Statera or Events participant pages)
// Admin API routes use Supabase auth, not Clerk
function isClerkRoute(request: NextRequest): boolean {
  const path = request.nextUrl.pathname;
  if (path.startsWith('/api/statera/admin')) return false;
  if (path.startsWith('/api/events') && path.includes('/admin')) return false;
  return (
    path.startsWith('/statera') ||
    path.startsWith('/api/statera') ||
    path.startsWith('/events') ||
    path.startsWith('/api/events')
  );
}

// Clerk middleware handler
const handleClerk = clerkMiddleware(async (auth, request) => {
  if (isClerkProtected(request)) {
    await auth.protect();
  }
  return NextResponse.next();
});

// Supabase session refresh (for non-Statera routes)
async function handleSupabase(request: NextRequest): Promise<NextResponse> {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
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
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          });
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  // Refresh the Supabase session
  await supabase.auth.getUser();

  return response;
}

// Main middleware: routes to Clerk or Supabase based on path
export default async function middleware(request: NextRequest) {
  if (isClerkRoute(request)) {
    return handleClerk(request, {} as any);
  }
  return handleSupabase(request);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (images, etc)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|lottie)$).*)',
  ],
};
