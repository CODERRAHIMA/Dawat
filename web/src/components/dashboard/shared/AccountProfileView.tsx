"use client";

import { useState } from "react";
import { useSession } from "@/lib/auth-client";
import PersonalInfoForm, {
  type PersonalInfoPayload,
} from "@/components/dashboard/manager/profile/PersonalInfoForm";
import { API_BASE } from "@/components/dashboard/manager/profile/profile.constants";

interface AccountProfileViewProps {
  pageTitle: string;
  pageSubtitle: string;
  cardHeading: string;
  cardSubheading: string;
  submitLabel: string;
}

export default function AccountProfileView({
  pageTitle,
  pageSubtitle,
  cardHeading,
  cardSubheading,
  submitLabel,
}: AccountProfileViewProps) {
  const {
    data: session,
    isPending: isSessionPending,
    refetch: refetchSession,
  } = useSession();

  const userId = session?.user?.id ?? "";
  const accountName = session?.user?.name ?? "";
  const accountEmail = session?.user?.email ?? "";
  const accountImage = session?.user?.image ?? "/defaultProfile.jpg";

  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleSave = async (payload: PersonalInfoPayload) => {
    if (!userId) return;

    setIsSaving(true);
    setNotice(null);

    try {
      const res = await fetch(`${API_BASE}/users/${userId}/profile`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();

      if (!res.ok) {
        setNotice({
          type: "error",
          text: json?.message || "Could not update profile.",
        });
        return;
      }

      await refetchSession();
      setNotice({
        type: "success",
        text: "Profile updated successfully.",
      });
    } catch {
      setNotice({
        type: "error",
        text: "Network error while updating profile.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="w-full space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-[#302821] sm:text-3xl">
          {pageTitle}
        </h1>
        <p className="mt-1 text-sm text-[#6F655B]">{pageSubtitle}</p>
      </div>

      {notice && (
        <div
          className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm ${
            notice.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          <span>{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-xs font-semibold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {isSessionPending ? (
        <div className="h-72 animate-pulse rounded-2xl border border-[#E9DFD1] bg-[#EFE8DB]/60" />
      ) : !userId ? (
        <div className="rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] p-8 text-center text-sm text-[#6F655B]">
          Please sign in to manage your profile.
        </div>
      ) : (
        <PersonalInfoForm
          key={`${userId}-${accountName}-${accountImage}`}
          initialName={accountName}
          email={accountEmail}
          initialImage={accountImage}
          isSaving={isSaving}
          onSave={handleSave}
          heading={cardHeading}
          subheading={cardSubheading}
          submitLabel={submitLabel}
        />
      )}
    </div>
  );
}
