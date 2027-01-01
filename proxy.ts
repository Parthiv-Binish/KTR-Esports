import { NextResponse, type NextRequest } from "next/server";
import { auth, requireAuthConfiguration } from "@/lib/auth/server";

export async function proxy(request: NextRequest) {
  if (!auth) return NextResponse.next();
  const response = await requireAuthConfiguration().middleware({
    loginUrl: "/auth/sign-in",
    publicRoutes: ["/", "/auth/sign-in", "/auth/sign-up", "/auth/forgot-password", "/auth/reset-password", "/tournaments", "/matches", "/leaderboards", "/players", "/teams", "/announcements", "/api/auth", "/api/me", "/api/tournaments", "/api/matches", "/api/leaderboards", "/api/players", "/api/teams", "/api/announcements"],
  })(request);

  return response ?? NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};