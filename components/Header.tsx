"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RxCaretLeft, RxCaretRight } from "react-icons/rx";
import { HiHome } from "react-icons/hi";
import { BiSearch } from "react-icons/bi";
import { twMerge } from "tailwind-merge";
import Button from "./Button";
import useAuthModal from "@/hooks/useAuthModal";
import { useUser } from "@/hooks/useUser";
import { FaUserAlt } from "react-icons/fa";
import { browserClient } from "@/lib/supabase/browser";
import toast from "react-hot-toast";

interface HeaderProps {
  children: React.ReactNode;
  className?: string;
}

const Header: React.FC<HeaderProps> = ({ children, className }) => {
  const authModal = useAuthModal();
  const router = useRouter();

  const supabaseClient = browserClient();
  const { user, isLoading } = useUser();
  const [signingOut, setSigningOut] = useState(false);

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      const { error } = await supabaseClient.auth.signOut({ scope: "local" });
      if (error) throw error;
      toast.success("Logged out successfully");
    } catch {
      toast.error("Could not log out. Please try again.");
    } finally { setSigningOut(false); }
  };
  return (
    <div
      className={twMerge(
        `h-fit bg-gradient-to-b from-emerald-800 p-6`,
        className
      )}
    >
      <div className="w-full mb-4 flex items-center justify-between">
        <div className="hidden md:flex gap-x-2 items-center">
          <button
            onClick={() => router.back()}
            className="rounded-full bg-black flex items-center justify-center hover:opacity-75 transition"
          >
            <RxCaretLeft size={35} className="text-white" />
          </button>
          <button
            onClick={() => router.forward()}
            className="rounded-full bg-black flex items-center justify-center hover:opacity-75 transition"
          >
            <RxCaretRight size={35} className="text-white" />
          </button>
        </div>
        <div className="flex md:hidden gap-x-2 items-center">
          <button aria-label="Home" onClick={() => router.push("/")} className="rounded-full flex items-center justify-center bg-white p-2 hover:opacity-75 transition">
            <HiHome size={20} className="text-black" />
          </button>
          <button aria-label="Search" onClick={() => router.push("/search")} className="rounded-full flex items-center justify-center bg-white p-2 hover:opacity-75 transition">
            <BiSearch size={20} className="text-black" />
          </button>
        </div>
        <div className="flex justify-between gap-x-4 items-center">
          {isLoading ? null : user ? (
            <div className="flex gap-x-4 items-center">
              <Button disabled={signingOut} onClick={handleLogout} className="bg-white px-6 py-2">
                {signingOut ? "Logging out…" : "Log out"}
              </Button>
              <span aria-label="Signed in" title={user.email} className="p-2"><FaUserAlt /></span>
            </div>
          ): (
            <>
              <div>
                <Button
                  onClick={() => authModal.onOpen("signup")}
              className="bg-transparent text-neutral-300 font-medium"
            >
              Sign up
            </Button>
          </div>
          <div>
            <Button onClick={() => authModal.onOpen("login")} className="bg-white px-6 py-2">
              Log in
            </Button>
          </div>
          </>
        )}
        </div>
      </div>
      {children}
    </div>
  );
};

export default Header;
