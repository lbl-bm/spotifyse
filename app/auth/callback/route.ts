import { type NextRequest } from "next/server";
import { serverClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  let location = "/?auth=expired";
  if (code) {
    const client = await serverClient();
    const flowId = request.nextUrl.searchParams.get("sb_flow_id");
    const { data, error } = await client.auth.exchangeCodeForSession(code, flowId ? { flowId } : undefined);
    if (!error) {
      const changePassword = request.nextUrl.searchParams.get("flow") === "reset" || ("redirectType" in data && data.redirectType === "recovery");
      location = changePassword ? "/auth/password" : "/";
    }
  }
  // The public request origin may differ from the hostname of the Next.js server.
  return new Response(null, { status: 303, headers: { Location: location, "Cache-Control": "private, no-store" } });
}
