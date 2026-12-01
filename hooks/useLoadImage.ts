"use client";

import { Song } from "@/types";
import { browserClient } from "@/lib/supabase/browser";

const useLoadImage = (song: Song) => {
    const supabase = browserClient();

    if(!song) {
        return null;
    }

    const {data:imageData} = supabase.storage.from("images").getPublicUrl(song.image_path);

    return imageData.publicUrl;
}

export default useLoadImage;