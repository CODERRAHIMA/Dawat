"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  Check,
  CheckCircle2,
  Clock,
  Eye,
  Search,
  ShieldCheck,
  ShieldOff,
  Store,
  UserPlus,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import PackageStats, {
  type StatCardItem,
} from "@/components/dashboard/PackageStats";
import ManagerStatusDialog from "@/components/dashboard/admin/managers/ManagerStatusDialog";
import AuthorizeManagerDialog from "@/components/dashboard/admin/managers/AuthorizeManagerDialog";
import {
  API_BASE,
  MANAGER_TABS,
  type ApprovalStatus,
  type ManagerBusiness,
  type ManagerDialogAction,
  type ManagerFilterTab,
} from "@/components/dashboard/admin/managers/manager.constants";
import ManagerDetailsDialog from "@/components/dashboard/admin/managers/ManagerDetailsDialog";
import { getAuthHeaders } from "@/lib/auth-client";

const APPROVAL_BADGE: Record<ApprovalStatus, { label: string; style: string }> =
  {
    PENDING: {
      label: "Pending",
      style: "bg-[#FDF0DD] text-[#B77945]",
    },
    APPROVED: {
      label: "Approved",
      style: "bg-[#E8F0E5] text-[#557A48]",
    },
    REJECTED: {
      label: "Rejected",
      style: "bg-red-100 text-red-700",
    },
  };

export default function ManageManagersPage() {
  const [managers, setManagers] = useState<ManagerBusiness[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<ManagerFilterTab>("all");
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [detailsManager, setDetailsManager] = useState<ManagerBusiness | null>(
    null,
  );
  const [showAuthorize, setShowAuthorize] = useState(false);

  const [selectedManager, setSelectedManager] =
    useState<ManagerBusiness | null>(null);
  const [selectedAction, setSelectedAction] =
    useState<ManagerDialogAction | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [dialogError, setDialogError] = useState<string | null>(null);

  const reloadManagers = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/businesses`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.message || "Failed to load catering managers");
      }
      setManagers(Array.isArray(json?.data) ? json.data : []);
    } catch (err) {
      setNotice({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Failed to load catering managers",
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const loadInitial = async () => {
      try {
        const res = await fetch(`${API_BASE}/businesses`, {
          cache: "no-store",
        });
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json?.message || "Failed to load catering managers");
        }
        if (active) {
          setManagers(Array.isArray(json?.data) ? json.data : []);
        }
      } catch (err) {
        if (active) {
          setNotice({
            type: "error",
            text:
              err instanceof Error
                ? err.message
                : "Failed to load catering managers",
          });
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void loadInitial();

    return () => {
      active = false;
    };
  }, []);

  const managerStats: StatCardItem[] = useMemo(
    () => [
      {
        title: "Total Managers",
        value: managers.length,
        description: "Registered catering businesses",
        icon: Store,
        iconBg: "bg-[#F5EBDD]",
        iconColor: "text-[#A66B37]",
      },
      {
        title: "Pending Approval",
        value: managers.filter(
          (m) => (m.approvalStatus ?? "PENDING") === "PENDING",
        ).length,
        description: "Awaiting admin review",
        icon: Clock,
        iconBg: "bg-[#FDF0DD]",
        iconColor: "text-[#B77945]",
      },
      {
        title: "Active Accounts",
        value: managers.filter((m) => m.isActive !== false).length,
        description: "Currently enabled managers",
        icon: CheckCircle2,
        iconBg: "bg-[#E8F0E5]",
        iconColor: "text-[#557A48]",
      },
      {
        title: "Inactive Accounts",
        value: managers.filter((m) => m.isActive === false).length,
        description: "Paused or deactivated",
        icon: ShieldOff,
        iconBg: "bg-[#EEEAE5]",
        iconColor: "text-[#81776D]",
      },
    ],
    [managers],
  );

  const filteredManagers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return managers.filter((item) => {
      const isActive = item.isActive !== false;
      const approval = item.approvalStatus ?? "PENDING";

      if (activeTab === "pending" && approval !== "PENDING") return false;
      if (activeTab === "active" && !isActive) return false;
      if (activeTab === "inactive" && isActive) return false;

      if (!q) return true;
      return (
        item.businessName.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        (item.address ?? "").toLowerCase().includes(q)
      );
    });
  }, [managers, activeTab, searchQuery]);

  const openActionDialog = (
    manager: ManagerBusiness,
    action: ManagerDialogAction,
  ) => {
    setDialogError(null);
    setSelectedManager(manager);
    setSelectedAction(action);
  };

  const closeActionDialog = () => {
    setSelectedManager(null);
    setSelectedAction(null);
    setDialogError(null);
  };

  const handleConfirmAction = async () => {
    if (!selectedManager || !selectedAction) return;

    const payload: { isActive?: boolean; approvalStatus?: ApprovalStatus } =
      selectedAction === "APPROVE"
        ? { approvalStatus: "APPROVED", isActive: true }
        : selectedAction === "REJECT"
          ? { approvalStatus: "REJECTED", isActive: false }
          : selectedAction === "ACTIVATE"
            ? { isActive: true }
            : { isActive: false };

    setIsUpdating(true);
    setDialogError(null);
    setNotice(null);

    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch(
        `${API_BASE}/businesses/${selectedManager._id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            ...authHeaders,
          },
          body: JSON.stringify(payload),
        },
      );

      const json = await res.json();

      if (!res.ok) {
        setDialogError(json?.message || "Could not update manager status.");
        return;
      }

      const targetName = selectedManager.businessName;
      closeActionDialog();
      setNotice({
        type: "success",
        text: `Updated "${targetName}" successfully.`,
      });
      await reloadManagers();
    } catch {
      setDialogError("Network error while updating manager status.");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#302821] sm:text-3xl">
            Manage Catering Managers
          </h1>
          <p className="mt-1 text-sm text-[#6F655B]">
            Authorize managers, inspect their packages and bookings, and control
            account status.
          </p>
        </div>

        <Button
          type="button"
          onClick={() => setShowAuthorize(true)}
          className="w-fit bg-[#B77945] text-white hover:bg-[#98663A]"
        >
          <UserPlus className="h-4 w-4" />
          Add / Authorize Manager
        </Button>
      </div>

      <PackageStats items={managerStats} ariaLabel="Catering manager stats" />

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

      {/* Search & Filter Tabs */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-md">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6F655B]"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by business name, email, or address..."
            className="w-full rounded-xl border border-[#E9DFD1] bg-[#FFFCF7] py-2.5 pl-10 pr-4 text-sm text-[#302821] outline-none transition focus:border-[#B77945]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {MANAGER_TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setActiveTab(tab.value)}
              className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                activeTab === tab.value
                  ? "border-[#302821] bg-[#302821] text-white"
                  : "border-[#E9DFD1] bg-[#FFFCF7] text-[#6F655B] hover:bg-[#EFE8DB]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7]">
        {isLoading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-16 animate-pulse rounded-xl bg-[#EFE8DB]"
              />
            ))}
          </div>
        ) : filteredManagers.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <Store size={32} className="mx-auto text-[#B77945]" />
            <p className="mt-3 font-serif text-lg font-semibold text-[#302821]">
              No catering managers found
            </p>
            <p className="mt-1 text-sm text-[#6F655B]">
              Try adjusting your search or filter tab.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#EFE8DB] bg-[#F5EBDD]/60 text-xs uppercase tracking-wider text-[#6F655B]">
                  <th className="px-5 py-3.5 font-semibold">Business</th>
                  <th className="px-5 py-3.5 font-semibold">Email</th>
                  <th className="px-5 py-3.5 font-semibold">Location</th>
                  <th className="px-5 py-3.5 font-semibold">Approval</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE8DB]">
                {filteredManagers.map((manager) => {
                  const isActive = manager.isActive !== false;
                  const approval = manager.approvalStatus ?? "PENDING";
                  const badge = APPROVAL_BADGE[approval];

                  return (
                    <tr
                      key={manager._id}
                      className="transition hover:bg-[#F5EBDD]/30"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-[#E9DFD1] bg-[#F5EBDD]">
                            <Image
                              src={manager.logo || "/defaultProfile.jpg"}
                              alt={manager.businessName}
                              fill
                              sizes="44px"
                              className="object-cover"
                            />
                          </div>
                          <span className="font-serif text-base font-bold text-[#302821]">
                            {manager.businessName}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-[#6F655B]">
                        {manager.email}
                      </td>

                      <td className="px-5 py-4 text-[#6F655B]">
                        {manager.address || "Not provided"}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${badge.style}`}
                        >
                          {badge.label}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                            isActive
                              ? "bg-[#E8F0E5] text-[#557A48]"
                              : "bg-[#FDF0DD] text-[#B77945]"
                          }`}
                        >
                          {isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setDetailsManager(manager)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#D5C3AC] px-2.5 py-1.5 text-xs font-semibold text-[#302821] transition hover:bg-[#EFE8DB]"
                          >
                            <Eye size={14} />
                            View
                          </button>

                          {approval === "PENDING" && (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  openActionDialog(manager, "APPROVE")
                                }
                                className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50"
                              >
                                <Check size={14} />
                                Approve
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  openActionDialog(manager, "REJECT")
                                }
                                className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                              >
                                <X size={14} />
                                Reject
                              </button>
                            </>
                          )}

                          {approval !== "PENDING" && (
                            <button
                              type="button"
                              onClick={() =>
                                openActionDialog(
                                  manager,
                                  isActive ? "DEACTIVATE" : "ACTIVATE",
                                )
                              }
                              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                                isActive
                                  ? "border-red-200 text-red-600 hover:bg-red-50"
                                  : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                              }`}
                            >
                              {isActive ? (
                                <>
                                  <ShieldOff size={14} />
                                  Deactivate
                                </>
                              ) : (
                                <>
                                  <ShieldCheck size={14} />
                                  Activate
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ManagerStatusDialog
        manager={selectedManager}
        action={selectedAction}
        isUpdating={isUpdating}
        errorMessage={dialogError}
        onCancel={closeActionDialog}
        onConfirm={handleConfirmAction}
      />

      <ManagerDetailsDialog
        manager={detailsManager}
        onClose={() => setDetailsManager(null)}
      />

      <AuthorizeManagerDialog
        open={showAuthorize}
        onClose={() => setShowAuthorize(false)}
        onAuthorized={async (savedName) => {
          setShowAuthorize(false);
          setNotice({
            type: "success",
            text: `Authorized "${savedName}" as an active catering manager.`,
          });
          await reloadManagers();
        }}
      />
    </div>
  );
}
