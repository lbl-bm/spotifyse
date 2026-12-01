import { createBrowserClient } from "@supabase/ssr";
import { serviceUrl, publicKey } from "./config";

export function browserClient() {
  return createBrowserClient(serviceUrl, publicKey);
}
