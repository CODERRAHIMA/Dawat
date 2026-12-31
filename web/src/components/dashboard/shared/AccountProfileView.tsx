"use client";

import { useEffect, useState } from "react";
import { authClient, getAuthHeaders, useSession } from "@/lib/auth-client";
import PersonalInfoForm, {
  type PersonalInfoPayload,
} from "@/components/dashboard/manager/profile/PersonalInfoForm";
import { API_BASE } from "@/components/dashboard/manager/profile/profile.constants";

interface StoredProfile {
  name?: string;
  email?: string;
  image?: string | null;
  phone?: string;
  address?: string;
  role?: string;
}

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
  const sessionName = session?.user?.name ?? "";
  const sessionEmail = session?.user?.email ?? "";
  const sessionImage = session?.user?.image ?? "/defaultProfile.jpg";

  const [storedProfile, setStoredProfile] = useState<StoredProfile | null>(
    null,
  );
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (isSessionPending || !userId) return;

    let active = true;

    const loadProfile = async () => {
      try {
        const authHeaders = await getAuthHeaders();
        const res = await fetch(`${API_BASE}/users/${userId}/profile`, {
          headers: { ...authHeaders },
          cache: "no-store",
        });
        const json = await res.json();
        if (active && res.ok && json?.data) {
          setStoredProfile(json.data);
        }
      } catch {
        // Fallback to session values if profile lookup fails
      } finally {
        if (active) {
          setIsLoadingProfile(false);
        }
      }
    };

    void loadProfile();

    return () => {
      active = false;
    };
  }, [userId, isSessionPending]);

  const handleSave = async (payload: PersonalInfoPayload) => {
    if (!userId) return;

    setIsSaving(true);
    setNotice(null);

    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch(`${API_BASE}/users/${userId}/profile`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders,
        },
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

      if (json?.data) {
        setStoredProfile(json.data);
      }

      await authClient.updateUser({
        name: payload.name,
        image: payload.image,
      });
      await refetchSession({ query: { disableCookieCache: true } });

      setNotice({
        type: "success",
        text: "Profile updated successfully.",
      });
      window.location.reload();
    } catch {
      setNotice({
        type: "error",
        text: "Network error while updating profile.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const displayName = storedProfile?.name ?? sessionName;
  const displayEmail = storedProfile?.email ?? sessionEmail;
  const displayImage = storedProfile?.image ?? sessionImage;
  const displayPhone = storedProfile?.phone ?? "";
  const displayAddress = storedProfile?.address ?? "";
  const displayRole = storedProfile?.role ?? "customer";

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#302821] sm:text-3xl">
            {pageTitle}
          </h1>
          <p className="mt-1 text-sm text-[#6F655B]">{pageSubtitle}</p>
        </div>

        {userId && (
          <span className="inline-flex w-fit rounded-full bg-[#F5EBDD] px-3.5 py-1 text-xs font-semibold capitalize text-[#B77945]">
            {displayRole}
          </span>
        )}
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
        <div className="h-80 animate-pulse rounded-2xl border border-[#E9DFD1] bg-[#EFE8DB]/60" />
      ) : !userId ? (
        <div className="rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] p-8 text-center text-sm text-[#6F655B]">
          Please sign in to manage your profile.
        </div>
      ) : isLoadingProfile ? (
        <div className="h-80 animate-pulse rounded-2xl border border-[#E9DFD1] bg-[#EFE8DB]/60" />
      ) : (
        <PersonalInfoForm
          key={`${userId}-${displayName}-${displayImage}-${displayPhone}-${displayAddress}`}
          initialName={displayName}
          email={displayEmail}
          initialImage={displayImage}
          initialPhone={displayPhone}
          initialAddress={displayAddress}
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
