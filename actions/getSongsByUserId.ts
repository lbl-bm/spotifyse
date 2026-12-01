import { Song } from "@/types";
import { serverClient } from "@/lib/supabase/server";

export default async function getSongsByUserId(): Promise<Song[]> {
  const client = await serverClient();
  const { data: { user } } = await client.auth.getUser();
  if (!user) return [];

  const { data, error } = await client.from("songs").select("*")
    .eq("user_id", user.id).order("created_at", { ascending: false });
  if (error) console.error(error.message);
  return data ?? [];
}
