import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { serviceUrl, publicKey } from "./config";

export async function serverClient() {
  const jar = await cookies();
  return createServerClient(serviceUrl, publicKey, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (updates) => {
        try {
          for (const { name, value, options } of updates) jar.set(name, value, options);
        } catch {
          // Server Components read refreshed cookies from the middleware request.
        }
      },
    },
  });
}
