import { Song } from "@/types";
import { serverClient } from "@/lib/supabase/server";

export default async function getLikedSongs(): Promise<Song[]> {
  const client = await serverClient();
  const { data: { user } } = await client.auth.getUser();
  if (!user) return [];

  const { data, error } = await client.from("liked_songs").select("*, songs(*)")
    .eq("user_id", user.id).order("created_at", { ascending: false });
  if (error) console.error(error.message);
  return (data ?? []).map((item) => item.songs as Song).filter(Boolean);
}
