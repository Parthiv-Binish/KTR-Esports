import type { createNeonAuth } from "@neon/auth/next/server";
import { requireAuthConfiguration } from "@/lib/auth/server";

export const runtime = "nodejs";

type AuthHandlers = ReturnType<ReturnType<typeof createNeonAuth>["handler"]>;
type AuthRouteContext = Parameters<AuthHandlers["GET"]>[1];

export const GET = (request: Request, context: AuthRouteContext) => requireAuthConfiguration().handler().GET(request, context);
export const POST = (request: Request, context: AuthRouteContext) => requireAuthConfiguration().handler().POST(request, context);
export const PUT = (request: Request, context: AuthRouteContext) => requireAuthConfiguration().handler().PUT(request, context);
export const PATCH = (request: Request, context: AuthRouteContext) => requireAuthConfiguration().handler().PATCH(request, context);
export const DELETE = (request: Request, context: AuthRouteContext) => requireAuthConfiguration().handler().DELETE(request, context);