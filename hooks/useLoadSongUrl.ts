import { Song } from "@/types";
import { browserClient } from "@/lib/supabase/browser";

const useLoadSongUrl = (song:Song) => {
  const supabaseClient = browserClient();

  if(!song){
    return '';
  }

  const {data: songData} = supabaseClient.storage.from('songs').getPublicUrl(song.song_path);

  return songData.publicUrl;
}

export default useLoadSongUrl;