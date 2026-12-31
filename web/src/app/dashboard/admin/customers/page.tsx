"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  Building2,
  Eye,
  Search,
  ShieldCheck,
  UserCog,
  Users,
} from "lucide-react";
import PackageStats, {
  type StatCardItem,
} from "@/components/dashboard/PackageStats";
import CustomerRoleDialog from "@/components/dashboard/admin/customers/CustomerRoleDialog";
import CustomerDetailsDialog from "@/components/dashboard/admin/customers/CustomerDetailsDialog";
import {
  API_BASE,
  CUSTOMER_TABS,
  ROLE_BADGE_STYLE,
  normalizeRole,
  type CustomerFilterTab,
  type PlatformUser,
  type UserRole,
} from "@/components/dashboard/admin/customers/customer.constants";
import { getAuthHeaders } from "@/lib/auth-client";

type PendingBusinessReq = {
  _id: string;
  managerId: string;
  businessName: string;
  approvalStatus?: "PENDING" | "APPROVED" | "REJECTED";
};

export default function ManageCustomersPage() {
  const [users, setUsers] = useState<PlatformUser[]>([]);
  const [pendingByUserId, setPendingByUserId] = useState<
    Record<string, PendingBusinessReq>
  >({});
  const [approvingBizId, setApprovingBizId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<CustomerFilterTab>("all");
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [detailsUser, setDetailsUser] = useState<PlatformUser | null>(null);
  const [selectedUser, setSelectedUser] = useState<PlatformUser | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [dialogError, setDialogError] = useState<string | null>(null);

  const reloadUsers = useCallback(async () => {
    try {
      const authHeaders = await getAuthHeaders();
      const [usersRes, bizRes] = await Promise.all([
        fetch(`${API_BASE}/users`, {
          headers: { ...authHeaders },
          cache: "no-store",
        }),
        fetch(`${API_BASE}/businesses`, { cache: "no-store" }),
      ]);

      const usersJson = await usersRes.json();
      if (!usersRes.ok) {
        throw new Error(usersJson?.message || "Failed to load users");
      }
      setUsers(Array.isArray(usersJson?.data) ? usersJson.data : []);

      if (bizRes.ok) {
        const bizJson = await bizRes.json();
        const list: PendingBusinessReq[] = Array.isArray(bizJson?.data)
          ? bizJson.data
          : [];
        const nextMap: Record<string, PendingBusinessReq> = {};
        for (const biz of list) {
          if (
            biz.managerId &&
            (biz.approvalStatus ?? "PENDING") === "PENDING"
          ) {
            nextMap[String(biz.managerId)] = biz;
          }
        }
        setPendingByUserId(nextMap);
      }
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to load users",
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const loadInitial = async () => {
      try {
        const authHeaders = await getAuthHeaders();
        const [usersRes, bizRes] = await Promise.all([
          fetch(`${API_BASE}/users`, {
            headers: { ...authHeaders },
            cache: "no-store",
          }),
          fetch(`${API_BASE}/businesses`, { cache: "no-store" }),
        ]);

        const usersJson = await usersRes.json();
        if (!usersRes.ok) {
          throw new Error(usersJson?.message || "Failed to load users");
        }

        const nextMap: Record<string, PendingBusinessReq> = {};
        if (bizRes.ok) {
          const bizJson = await bizRes.json();
          const list: PendingBusinessReq[] = Array.isArray(bizJson?.data)
            ? bizJson.data
            : [];
          for (const biz of list) {
            if (
              biz.managerId &&
              (biz.approvalStatus ?? "PENDING") === "PENDING"
            ) {
              nextMap[String(biz.managerId)] = biz;
            }
          }
        }

        if (active) {
          setUsers(Array.isArray(usersJson?.data) ? usersJson.data : []);
          setPendingByUserId(nextMap);
        }
      } catch (err) {
        if (active) {
          setNotice({
            type: "error",
            text: err instanceof Error ? err.message : "Failed to load users",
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

  const userStats: StatCardItem[] = useMemo(
    () => [
      {
        title: "Total Users",
        value: users.length,
        description: "All registered accounts",
        icon: Users,
        iconBg: "bg-[#F5EBDD]",
        iconColor: "text-[#A66B37]",
      },
      {
        title: "Customers",
        value: users.filter((u) => normalizeRole(u.role) === "customer").length,
        description: "Standard customer accounts",
        icon: Users,
        iconBg: "bg-[#E8F0E5]",
        iconColor: "text-[#557A48]",
      },
      {
        title: "Managers",
        value: users.filter((u) => normalizeRole(u.role) === "manager").length,
        description: "Catering business managers",
        icon: Building2,
        iconBg: "bg-[#FDF0DD]",
        iconColor: "text-[#B77945]",
      },
      {
        title: "Admins",
        value: users.filter((u) => normalizeRole(u.role) === "admin").length,
        description: "Platform administrators",
        icon: ShieldCheck,
        iconBg: "bg-[#EEEAE5]",
        iconColor: "text-[#6F655B]",
      },
    ],
    [users],
  );

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return users.filter((item) => {
      const role = normalizeRole(item.role);
      if (activeTab !== "all" && role !== activeTab) return false;

      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q)
      );
    });
  }, [users, activeTab, searchQuery]);

  const handleConfirmRoleChange = async (nextRole: UserRole) => {
    if (!selectedUser) return;

    setIsUpdating(true);
    setDialogError(null);
    setNotice(null);

    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch(`${API_BASE}/users/${selectedUser._id}/role`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders,
        },
        body: JSON.stringify({ role: nextRole }),
      });

      const json = await res.json();

      if (!res.ok) {
        setDialogError(json?.message || "Could not update user role.");
        return;
      }

      const targetName = selectedUser.name;
      setSelectedUser(null);
      setNotice({
        type: "success",
        text: `Updated "${targetName}" role to ${nextRole}.`,
      });
      await reloadUsers();
    } catch {
      setDialogError("Network error while updating user role.");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleApproveRequest = async (biz: PendingBusinessReq) => {
    setApprovingBizId(biz._id);
    setNotice(null);

    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch(`${API_BASE}/businesses/${biz._id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders,
        },
        body: JSON.stringify({ approvalStatus: "APPROVED", isActive: true }),
      });
      const json = await res.json();

      if (!res.ok) {
        setNotice({
          type: "error",
          text: json?.message || "Could not approve manager request.",
        });
        return;
      }

      setNotice({
        type: "success",
        text: `Approved "${biz.businessName}" and promoted user to Manager.`,
      });
      await reloadUsers();
    } catch {
      setNotice({
        type: "error",
        text: "Network error while approving manager request.",
      });
    } finally {
      setApprovingBizId(null);
    }
  };

  return (
    <div className="w-full space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-[#302821] sm:text-3xl">
          Manage Customers
        </h1>
        <p className="mt-1 text-sm text-[#6F655B]">
          Search registered users, inspect individual details, and promote
          customers to Manager or Admin.
        </p>
      </div>

      <PackageStats items={userStats} ariaLabel="Customer and user stats" />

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

      {/* Search & Role Tabs */}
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
            placeholder="Search by name or email..."
            className="w-full rounded-xl border border-[#E9DFD1] bg-[#FFFCF7] py-2.5 pl-10 pr-4 text-sm text-[#302821] outline-none transition focus:border-[#B77945]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {CUSTOMER_TABS.map((tab) => (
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
        ) : filteredUsers.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <Users size={32} className="mx-auto text-[#B77945]" />
            <p className="mt-3 font-serif text-lg font-semibold text-[#302821]">
              No users found
            </p>
            <p className="mt-1 text-sm text-[#6F655B]">
              Try adjusting your search or role filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#EFE8DB] bg-[#F5EBDD]/60 text-xs uppercase tracking-wider text-[#6F655B]">
                  <th className="px-5 py-3.5 font-semibold">User</th>
                  <th className="px-5 py-3.5 font-semibold">Email</th>
                  <th className="px-5 py-3.5 font-semibold">Role</th>
                  <th className="px-5 py-3.5 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE8DB]">
                {filteredUsers.map((user) => {
                  const role = normalizeRole(user.role);
                  const pendingRequest = pendingByUserId[String(user._id)];
                  return (
                    <tr
                      key={user._id}
                      className="transition hover:bg-[#F5EBDD]/30"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-[#E9DFD1] bg-[#F5EBDD]">
                            <Image
                              src={user.image || "/defaultProfile.jpg"}
                              alt={user.name}
                              fill
                              sizes="40px"
                              className="object-cover"
                            />
                          </div>
                          <span className="font-serif text-base font-bold text-[#302821]">
                            {user.name}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-[#6F655B]">{user.email}</td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${ROLE_BADGE_STYLE[role]}`}
                        >
                          {role}
                        </span>
                        {pendingRequest && (
                          <div className="mt-1.5">
                            <span
                              title={`Business: ${pendingRequest.businessName}`}
                              className="inline-flex rounded-full border border-[#E9DFD1] bg-[#FDF0DD] px-2.5 py-0.5 text-[11px] font-semibold text-[#8F5A2C]"
                            >
                              Manager Request: {pendingRequest.businessName}
                            </span>
                          </div>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setDetailsUser(user)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#D5C3AC] px-2.5 py-1.5 text-xs font-semibold text-[#302821] transition hover:bg-[#EFE8DB]"
                          >
                            <Eye size={14} />
                            View
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setDialogError(null);
                              setSelectedUser(user);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5C3AC] px-3 py-1.5 text-xs font-semibold text-[#302821] transition hover:bg-[#EFE8DB]"
                          >
                            <UserCog size={14} />
                            Change Role
                          </button>
                          {pendingRequest && (
                            <button
                              type="button"
                              disabled={approvingBizId === pendingRequest._id}
                              onClick={() =>
                                void handleApproveRequest(pendingRequest)
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50"
                            >
                              {approvingBizId === pendingRequest._id
                                ? "Approving..."
                                : "Approve Manager"}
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

      <CustomerDetailsDialog
        user={detailsUser}
        onClose={() => setDetailsUser(null)}
      />

      <CustomerRoleDialog
        user={selectedUser}
        isUpdating={isUpdating}
        errorMessage={dialogError}
        onCancel={() => setSelectedUser(null)}
        onConfirm={handleConfirmRoleChange}
      />
    </div>
  );
}
