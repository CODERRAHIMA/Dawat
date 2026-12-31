"use client";

import { useEffect, useState } from "react";
import { Building2, User } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { authClient, getAuthHeaders, useSession } from "@/lib/auth-client";
import BusinessProfileForm from "@/components/dashboard/manager/profile/BusinessProfileForm";
import PersonalInfoForm, {
  type PersonalInfoPayload,
} from "@/components/dashboard/manager/profile/PersonalInfoForm";
import {
  API_BASE,
  APPROVAL_BADGE_MAP,
  type BusinessProfilePayload,
  type ManagerBusinessProfile,
} from "@/components/dashboard/manager/profile/profile.constants";

export default function ManagerProfilePage() {
  const {
    data: session,
    isPending: isSessionPending,
    refetch: refetchSession,
  } = useSession();

  const managerId = session?.user?.id ?? "";
  const accountName = session?.user?.name ?? "";
  const accountEmail = session?.user?.email ?? "";
  const accountImage = session?.user?.image ?? "/defaultProfile.jpg";

  const [profile, setProfile] = useState<ManagerBusinessProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingPersonal, setIsSavingPersonal] = useState(false);
  const [isSavingBusiness, setIsSavingBusiness] = useState(false);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (isSessionPending || !managerId) return;

    let active = true;

    const loadProfile = async () => {
      try {
        const authHeaders = await getAuthHeaders();
        const res = await fetch(`${API_BASE}/businesses/manager/${managerId}`, {
          headers: { ...authHeaders },
          cache: "no-store",
        });

        const json = await res.json();
        if (!res.ok) {
          throw new Error(json?.message || "Failed to load business profile");
        }
        if (active) {
          setProfile(json?.data ?? null);
        }
      } catch (err) {
        if (active) {
          setNotice({
            type: "error",
            text:
              err instanceof Error
                ? err.message
                : "Failed to load business profile",
          });
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void loadProfile();

    return () => {
      active = false;
    };
  }, [managerId, isSessionPending]);

  const handleSavePersonal = async (payload: PersonalInfoPayload) => {
    if (!managerId) return;

    setIsSavingPersonal(true);
    setNotice(null);

    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch(`${API_BASE}/users/${managerId}/profile`, {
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
          text: json?.message || "Could not update manager info.",
        });
        return;
      }

      await authClient.updateUser({
        name: payload.name,
        image: payload.image,
      });
      await refetchSession({ query: { disableCookieCache: true } });

      setNotice({
        type: "success",
        text: "Manager information updated successfully.",
      });
      window.location.reload();
    } catch {
      setNotice({
        type: "error",
        text: "Network error while updating manager info.",
      });
    } finally {
      setIsSavingPersonal(false);
    }
  };

  const handleSaveBusiness = async (payload: BusinessProfilePayload) => {
    if (!managerId) return;

    setIsSavingBusiness(true);
    setNotice(null);

    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch(`${API_BASE}/businesses/manager/${managerId}`, {
        method: "PUT",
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
          text: json?.message || "Could not save business info.",
        });
        return;
      }

      setProfile(json?.data ?? null);
      setNotice({
        type: "success",
        text: "Business information saved successfully.",
      });
      window.location.reload();
    } catch {
      setNotice({
        type: "error",
        text: "Network error while saving business info.",
      });
    } finally {
      setIsSavingBusiness(false);
    }
  };

  const approvalStatus = profile?.approvalStatus ?? "PENDING";
  const badge = APPROVAL_BADGE_MAP[approvalStatus];

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#302821] sm:text-3xl">
            Manager Profile
          </h1>
          <p className="mt-2 text-sm text-[#6F655B]">
            Switch between your personal account info and catering business
            details.
          </p>
        </div>

        {profile && (
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex rounded-full px-4 py-1.5 text-sm font-semibold ${badge.className}`}
            >
              {badge.label}
            </span>
            <span
              className={`inline-flex rounded-full px-4 py-1.5 text-sm font-semibold ${
                profile.isActive !== false
                  ? "bg-[#E8F0E5] text-[#557A48]"
                  : "bg-[#FDF0DD] text-[#B77945]"
              }`}
            >
              {profile.isActive !== false ? "Active" : "Inactive"}
            </span>
          </div>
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
      ) : !managerId ? (
        <div className="rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] p-8 text-center text-sm text-[#6F655B]">
          Please sign in as a manager to manage your profile.
        </div>
      ) : isLoading ? (
        <div className="h-80 animate-pulse rounded-2xl border border-[#E9DFD1] bg-[#EFE8DB]/60" />
      ) : (
        <Tabs defaultValue="manager" className="w-full space-y-5">
          <TabsList className="grid h-auto w-full grid-cols-2 gap-1.5 rounded-2xl border border-[#D9C9B5] bg-[#F5EBDD] p-1.5 shadow-sm group-data-[orientation=horizontal]/tabs:h-auto sm:w-[26rem]">
            <TabsTrigger
              value="manager"
              className="flex h-11 items-center justify-center gap-2 rounded-xl cursor-pointer px-4 text-sm font-semibold text-[#6F655B] transition-colors data-[state=active]:bg-[#B77945] data-[state=active]:text-white data-[state=active]:shadow-sm data-active:bg-[#B77945] data-active:text-white data-active:hover:text-white data-active:shadow-sm"
            >
              <User className="h-4 w-4 shrink-0" />
              <span>Manager Info</span>
            </TabsTrigger>

            <TabsTrigger
              value="business"
              className="flex h-11 items-center justify-center gap-2 rounded-xl cursor-pointer px-4 text-sm font-semibold text-[#6F655B] transition-colors data-[state=active]:bg-[#B77945] data-[state=active]:text-white data-[state=active]:shadow-sm data-active:bg-[#B77945] data-active:text-white data-active:hover:text-white data-active:shadow-sm"
            >
              <Building2 className="h-4 w-4 shrink-0" />
              <span>Business Info</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent
            value="manager"
            className="mt-0 focus-visible:outline-none"
          >
            <PersonalInfoForm
              key={`${managerId}-${accountName}-${accountImage}`}
              initialName={accountName}
              email={accountEmail}
              initialImage={accountImage}
              isSaving={isSavingPersonal}
              onSave={handleSavePersonal}
            />
          </TabsContent>

          <TabsContent
            value="business"
            className="mt-0 focus-visible:outline-none"
          >
            <BusinessProfileForm
              key={profile?._id ?? `new-${managerId}`}
              initialProfile={profile}
              defaultEmail={accountEmail}
              isSaving={isSavingBusiness}
              onSave={handleSaveBusiness}
            />
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
