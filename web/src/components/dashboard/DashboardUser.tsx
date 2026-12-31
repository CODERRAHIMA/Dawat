"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogOut } from "lucide-react";
import toast from "react-hot-toast";

import { signOut } from "@/lib/auth-client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

type DashboardUserProps = {
  name: string;
  email: string;
  image?: string | null;
};

const DEFAULT_AVATAR = "/defaultProfile.jpg";

export default function DashboardUser({
  name,
  email,
  image,
}: DashboardUserProps) {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);

    try {
      const { data, error } = await signOut();

      if (error || !data?.success) {
        toast.error("Unable to sign out. Please try again.");
        return;
      }

      toast.success("Signed out successfully.");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Unable to sign out. Please try again.");
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="flex items-center gap-3 rounded-xl border border-[#E4D8C5] bg-white/50 p-2.5 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:border-0 group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:p-0">
      <Avatar className="size-10 shrink-0">
        <AvatarImage
          src={image || DEFAULT_AVATAR}
          alt={name}
          referrerPolicy="no-referrer"
          className="object-cover"
        />
        <AvatarFallback className="bg-[#EFE5D5] p-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={DEFAULT_AVATAR}
            alt={name}
            className="h-full w-full object-cover"
          />
        </AvatarFallback>
      </Avatar>

      <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-semibold text-[#302821]">
            {name}
          </p>
        </div>
        <p className="truncate text-xs text-[#81776D]">{email}</p>
      </div>

      <button
        type="button"
        onClick={handleLogout}
        disabled={isLoggingOut}
        aria-label="Log out"
        title="Log out"
        className="shrink-0 cursor-pointer rounded-lg p-2 text-[#81776D] transition-colors hover:bg-[#B5472E]/10 hover:text-[#B5472E] disabled:cursor-not-allowed disabled:opacity-60 group-data-[collapsible=icon]:hidden"
      >
        {isLoggingOut ? (
          <Loader2 className="size-[18px] animate-spin" />
        ) : (
          <LogOut className="size-[18px]" />
        )}
      </button>
    </div>
  );
}
