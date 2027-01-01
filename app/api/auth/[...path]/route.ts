import { requireAuthConfiguration } from "@/lib/auth/server";

export const runtime = "nodejs";

export const GET = (request: Request) => requireAuthConfiguration().handler().GET(request);
export const POST = (request: Request) => requireAuthConfiguration().handler().POST(request);
export const PUT = (request: Request) => requireAuthConfiguration().handler().PUT(request);
export const PATCH = (request: Request) => requireAuthConfiguration().handler().PATCH(request);
export const DELETE = (request: Request) => requireAuthConfiguration().handler().DELETE(request);