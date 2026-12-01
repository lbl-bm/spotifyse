import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { useMemo } from "react";

import { Song } from "@/types";
import { browserClient } from "@/lib/supabase/browser";

const useGetSongById = (id?: string) => {
  const [isLoading, setIsLoading] = useState(false);
  const [song, setSong] = useState<Song | undefined>(undefined);
  const supabaseClient = browserClient();

  useEffect(() => {
    if (!id) {
      return;
    }

    setIsLoading(true);

    const fetchSong = async () => {
      const { data, error } = await supabaseClient
        .from("songs")
        .select("*")
        .eq("id", id)
        .single();

      if (error) {
        setIsLoading(false);
        return toast.error(error.message);
      }

      setSong(data as Song);
      setIsLoading(false);
    };
    fetchSong();
  }, [id, supabaseClient]);

  return useMemo (() => ({
    isLoading,
    song
  }),[isLoading, song])
};

export default useGetSongById;