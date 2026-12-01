import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { publicKey, serviceUrl } from "@/lib/supabase/config";

export async function middleware(request: NextRequest) {
  // Supabase can fall back to its configured Site URL for email links.
  if (request.nextUrl.pathname === "/" && request.nextUrl.searchParams.has("code")) {
    return new Response(null, { status: 303, headers: {
      Location: "/auth/callback" + request.nextUrl.search, "Cache-Control": "private, no-store",
    } });
  }
  let response = NextResponse.next({ request });
  const client = createServerClient(serviceUrl, publicKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (updates, headers) => {
        for (const { name, value } of updates) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of updates) response.cookies.set(name, value, options);
        for (const [name, value] of Object.entries(headers)) response.headers.set(name, value);
      },
    },
  });
  await client.auth.getUser();
  return response;
}

export const config = {
  matcher: ["/((?!_next/|favicon.ico|images/|.*\\.(?:svg|png|jpg|jpeg|webp|ico)$).*)"],
};
