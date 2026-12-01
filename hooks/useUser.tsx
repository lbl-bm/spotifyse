import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { browserClient } from "@/lib/supabase/browser";
import usePlayer from "./usePlayer";

const UserContext = createContext<{ user: User | null; isLoading: boolean } | undefined>(undefined);

export function MyUserContextProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const lastId = useRef<string | null | undefined>(undefined);
  const router = useRouter();

  useEffect(() => {
    const { data } = browserClient().auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setIsLoading(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (isLoading) return;
    const id = user?.id ?? null;
    if (lastId.current !== undefined && lastId.current !== id) {
      usePlayer.getState().reset();
      router.refresh();
    }
    lastId.current = id;
  }, [user?.id, isLoading, router]);

  return <UserContext.Provider value={{ user, isLoading }}>{children}</UserContext.Provider>;
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) throw new Error("useUser must be used inside UserProvider");
  return context;
}
