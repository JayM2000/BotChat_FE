import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";

// Routes anyone can open without logging in first (home, sign-in/up, and future public share links).
const isPublicRoute = createRouteMatcher([
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/s(.*)",
]);

// Protect all non-public routes by redirecting unauthenticated visitors to Clerk sign-in.
const clerkHandler = clerkMiddleware(async (auth, req) => {
  if (!isPublicRoute(req)) {
    await auth.protect();
  }
});

/**
 * Next.js 16 Proxy (formerly middleware.ts): checks Clerk authentication before serving protected pages.
 */
export function proxy(req: NextRequest, event: NextFetchEvent) {
  // Skip Clerk checks if API keys aren't added yet so local setup pages can still load.
  if (
    !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ||
    !process.env.CLERK_SECRET_KEY
  ) {
    return NextResponse.next();
  }
  return clerkHandler(req, event);
}

// Run this proxy on all page & API routes, skipping static assets like images, CSS, and fonts.
export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
