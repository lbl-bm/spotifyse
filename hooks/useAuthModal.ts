import { create } from "zustand";

export type AuthView = "login" | "signup" | "magic" | "join" | "forgot";
interface AuthModalStore {
  isOpen: boolean;
  view: AuthView;
  onOpen: (view?: AuthView) => void;
  onClose: () => void;
}

const useAuthModal = create<AuthModalStore>((set) => ({
  isOpen: false,
  view: "login",
  onOpen: (view = "login") => set({ isOpen: true, view }),
  onClose: () => set({ isOpen: false }),
}));

export default useAuthModal;
