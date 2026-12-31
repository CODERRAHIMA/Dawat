"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  FileEdit,
  ImageOff,
  Loader2,
  Package,
  Search,
  Trash2,
  Pencil,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import PackageStats, {
  type StatCardItem,
} from "@/components/dashboard/PackageStats";
import AdminDeletePackageDialog, {
  type AdminPackageRow,
} from "@/components/dashboard/admin/packages/AdminDeletePackageDialog";
import EditPackageDialog from "@/components/dashboard/manager/packages/EditPackageDialog";
import type { ManagerPackage } from "@/lib/package-options";
import { getAuthHeaders } from "@/lib/auth-client";

type AdminPackageTab = "ALL" | "PUBLISHED" | "HIDDEN" | "DRAFT";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
  "http://localhost:8080/api/v1";

const PACKAGE_TABS: { label: string; value: AdminPackageTab }[] = [
  { label: "All", value: "ALL" },
  { label: "Published", value: "PUBLISHED" },
  { label: "Hidden", value: "HIDDEN" },
  { label: "Draft", value: "DRAFT" },
];

const STATUS_OPTIONS = [
  { label: "Published", value: "PUBLISHED" },
  { label: "Draft", value: "DRAFT" },
] as const;

export default function AdminPackagesPage() {
  const [packages, setPackages] = useState<AdminPackageRow[]>([]);
  const [activeTab, setActiveTab] = useState<AdminPackageTab>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [editingPkg, setEditingPkg] = useState<AdminPackageRow | null>(null);
  const [deletingPkg, setDeletingPkg] = useState<AdminPackageRow | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const reloadPackages = useCallback(async () => {
    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch(`${API_BASE}/packages/admin/all`, {
        headers: { ...authHeaders },
        cache: "no-store",
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.message || "Failed to load packages.");
      }
      setPackages(Array.isArray(json?.data) ? json.data : []);
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to load packages.",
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
        const res = await fetch(`${API_BASE}/packages/admin/all`, {
          headers: { ...authHeaders },
          cache: "no-store",
        });

        const json = await res.json();
        if (!res.ok) {
          throw new Error(json?.message || "Failed to load packages.");
        }
        if (active) {
          setPackages(Array.isArray(json?.data) ? json.data : []);
        }
      } catch (err) {
        if (active) {
          setNotice({
            type: "error",
            text:
              err instanceof Error ? err.message : "Failed to load packages.",
          });
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void loadInitial();

    return () => {
      active = false;
    };
  }, []);

  const filteredPackages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return packages.filter((pkg) => {
      const active = pkg.isActive !== false;
      const status = pkg.status ?? "PUBLISHED";

      if (activeTab === "PUBLISHED" && !(status === "PUBLISHED" && active)) {
        return false;
      }
      if (activeTab === "HIDDEN" && active) return false;
      if (activeTab === "DRAFT" && status !== "DRAFT") return false;

      if (!q) return true;
      const businessName = pkg.businessId?.businessName ?? "";
      return (
        pkg.name.toLowerCase().includes(q) ||
        pkg.category.toLowerCase().includes(q) ||
        businessName.toLowerCase().includes(q)
      );
    });
  }, [packages, activeTab, searchQuery]);

  const stats: StatCardItem[] = useMemo(
    () => [
      {
        title: "Total Packages",
        value: packages.length,
        description: "Across all catering managers",
        icon: Package,
        iconBg: "bg-[#F5EBDD]",
        iconColor: "text-[#A66B37]",
      },
      {
        title: "Published",
        value: packages.filter(
          (p) =>
            (p.status ?? "PUBLISHED") === "PUBLISHED" && p.isActive !== false,
        ).length,
        description: "Visible to customers",
        icon: CheckCircle2,
        iconBg: "bg-[#E8F0E5]",
        iconColor: "text-[#557A48]",
      },
      {
        title: "Hidden",
        value: packages.filter((p) => p.isActive === false).length,
        description: "Hidden from public listings",
        icon: EyeOff,
        iconBg: "bg-[#EEEAE5]",
        iconColor: "text-[#81776D]",
      },
      {
        title: "Draft",
        value: packages.filter((p) => p.status === "DRAFT").length,
        description: "Not yet published by managers",
        icon: FileEdit,
        iconBg: "bg-[#FDF0DD]",
        iconColor: "text-[#B77945]",
      },
    ],
    [packages],
  );

  const handleToggleVisibility = async (pkg: AdminPackageRow) => {
    const nextActive = pkg.isActive === false;
    setTogglingId(pkg._id);
    setNotice(null);

    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch(`${API_BASE}/packages/${pkg._id}/visibility`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders,
        },
        body: JSON.stringify({ isActive: nextActive }),
      });

      const json = await res.json();

      if (!res.ok) {
        setNotice({
          type: "error",
          text: json?.message || "Could not update package visibility.",
        });
        return;
      }

      setNotice({
        type: "success",
        text: `"${pkg.name}" is now ${nextActive ? "visible" : "hidden"}.`,
      });
      await reloadPackages();
    } catch {
      setNotice({
        type: "error",
        text: "Network error while updating package visibility.",
      });
    } finally {
      setTogglingId(null);
    }
  };

  const handleStatusChange = async (
    pkg: AdminPackageRow,
    nextStatus: "PUBLISHED" | "DRAFT",
  ) => {
    const currentStatus = pkg.status ?? "PUBLISHED";
    if (nextStatus === currentStatus) return;

    setTogglingId(pkg._id);
    setNotice(null);

    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch(`${API_BASE}/packages/${pkg._id}/visibility`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders,
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      const json = await res.json();

      if (!res.ok) {
        setNotice({
          type: "error",
          text: json?.message || "Could not update publish status.",
        });
        return;
      }

      setNotice({
        type: "success",
        text:
          nextStatus === "PUBLISHED"
            ? `"${pkg.name}" is now published.`
            : `"${pkg.name}" moved back to draft.`,
      });
      await reloadPackages();
    } catch {
      setNotice({
        type: "error",
        text: "Network error while updating publish status.",
      });
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingPkg) return;

    setIsDeleting(true);
    setDeleteError(null);
    setNotice(null);

    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch(`${API_BASE}/packages/admin/${deletingPkg._id}`, {
        method: "DELETE",
        headers: { ...authHeaders },
      });

      const json = await res.json();

      if (!res.ok) {
        setDeleteError(json?.message || "Could not remove package.");
        return;
      }

      const removedName = deletingPkg.name;
      setDeletingPkg(null);
      setNotice({
        type: "success",
        text: `Removed "${removedName}" successfully.`,
      });
      await reloadPackages();
    } catch {
      setDeleteError("Network error while removing package.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="w-full space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-[#302821] sm:text-3xl">
          Manage All Packages
        </h1>
        <p className="mt-1 text-sm text-[#6F655B]">
          Monitor catering packages across all managers, control visibility, or
          remove unused listings.
        </p>
      </div>

      <PackageStats items={stats} ariaLabel="Platform package statistics" />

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

      {/* Search & Status Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-md">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6F655B]"
          />
          <Input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by package, category, or business..."
            className="h-11 rounded-xl border-[#E9DFD1] bg-[#FFFCF7] pl-10 text-sm text-[#302821] focus-visible:ring-[#B77945]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {PACKAGE_TABS.map((tab) => (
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
        ) : filteredPackages.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <Package size={32} className="mx-auto text-[#B77945]" />
            <p className="mt-3 font-serif text-lg font-semibold text-[#302821]">
              No packages found
            </p>
            <p className="mt-1 text-sm text-[#6F655B]">
              Try adjusting your search or filter tab.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#EFE8DB] bg-[#F5EBDD]/60 text-xs uppercase tracking-wider text-[#6F655B]">
                  <th className="px-5 py-3.5 font-semibold">Package</th>
                  <th className="px-5 py-3.5 font-semibold">Business</th>
                  <th className="px-5 py-3.5 font-semibold">Price / Person</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE8DB]">
                {filteredPackages.map((pkg) => {
                  const isActive = pkg.isActive !== false;
                  const status = pkg.status ?? "PUBLISHED";
                  const busy = togglingId === pkg._id;

                  return (
                    <tr
                      key={pkg._id}
                      className="transition hover:bg-[#F5EBDD]/30"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-[#E9DFD1] bg-[#F5EBDD]">
                            {pkg.images?.[0] ? (
                              <Image
                                src={pkg.images[0]}
                                alt={pkg.name}
                                fill
                                unoptimized
                                sizes="64px"
                                className="object-cover"
                              />
                            ) : (
                              <ImageOff
                                size={16}
                                className="absolute inset-0 m-auto text-[#B77945]"
                              />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-serif text-base font-bold text-[#302821]">
                              {pkg.name}
                            </p>
                            <p className="text-xs text-[#6F655B]">
                              {pkg.category}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-[#6F655B]">
                        {pkg.businessId?.businessName || "Unknown business"}
                      </td>

                      <td className="px-5 py-4 font-semibold text-[#8F5A2C]">
                        ৳{pkg.pricePerPerson.toLocaleString("en-US")}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Select
                            value={status}
                            disabled={busy}
                            onValueChange={(nextValue) => {
                              if (
                                nextValue === "PUBLISHED" ||
                                nextValue === "DRAFT"
                              ) {
                                void handleStatusChange(pkg, nextValue);
                              }
                            }}
                          >
                            <SelectTrigger
                              aria-label={`Publish status for ${pkg.name}`}
                              className={`h-9! w-[126px] cursor-pointer justify-between rounded-xl px-3 text-xs font-semibold shadow-none transition-colors focus-visible:ring-[#B77945]/20 disabled:cursor-not-allowed disabled:opacity-60 ${
                                status === "DRAFT"
                                  ? "border-[#E9DFD1] bg-[#FDF0DD] text-[#B77945] hover:border-[#D5C3AC] focus-visible:border-[#B77945]"
                                  : "border-[#D8E5D4] bg-[#E8F0E5] text-[#557A48] hover:border-[#B8CEB1] focus-visible:border-[#557A48]"
                              }`}
                            >
                              <SelectValue className="truncate font-semibold">
                                {status === "DRAFT" ? "Draft" : "Published"}
                              </SelectValue>
                            </SelectTrigger>

                            <SelectContent
                              side="bottom"
                              align="start"
                              sideOffset={6}
                              alignItemWithTrigger={false}
                              className="min-w-[var(--anchor-width)] rounded-xl border-[#E9DFD1] bg-[#FFFCF7] p-1.5 shadow-[0_12px_32px_rgba(48,40,33,0.12)]"
                            >
                              {STATUS_OPTIONS.map((option) => (
                                <SelectItem
                                  key={option.value}
                                  value={option.value}
                                  className="cursor-pointer rounded-lg py-2 text-xs text-[#302821] focus:bg-[#F5EBDD] focus:text-[#302821] data-[highlighted]:bg-[#F5EBDD]! data-[highlighted]:text-[#302821]! data-[selected]:font-semibold data-[selected]:text-[#8F5A2C] data-[state=checked]:font-semibold data-[state=checked]:text-[#8F5A2C]"
                                >
                                  {option.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>

                          {!isActive && (
                            <span className="inline-flex rounded-full bg-[#EEEAE5] px-2.5 py-0.5 text-[11px] font-semibold text-[#6F655B]">
                              Hidden
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/packages/${pkg._id}`}
                            aria-label={`View ${pkg.name}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#D5C3AC] px-2.5 py-1.5 text-xs font-semibold text-[#302821] transition hover:bg-[#EFE8DB]"
                          >
                            <Eye size={14} />
                            View
                          </Link>

                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={!pkg.businessId?.email}
                            onClick={() => setEditingPkg(pkg)}
                            className="border-[#D5C3AC] text-xs text-[#302821] hover:bg-[#EFE8DB]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </Button>

                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={busy}
                            onClick={() => void handleToggleVisibility(pkg)}
                            className="border-[#D5C3AC] text-xs text-[#302821] hover:bg-[#EFE8DB]"
                          >
                            {busy ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : isActive ? (
                              <EyeOff className="h-3.5 w-3.5" />
                            ) : (
                              <Eye className="h-3.5 w-3.5" />
                            )}
                            {isActive ? "Hide" : "Show"}
                          </Button>

                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setDeleteError(null);
                              setDeletingPkg(pkg);
                            }}
                            className="border-red-200 text-xs text-red-600 hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Remove
                          </Button>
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

      <AdminDeletePackageDialog
        pkg={deletingPkg}
        isDeleting={isDeleting}
        errorMessage={deleteError}
        onCancel={() => setDeletingPkg(null)}
        onConfirm={handleConfirmDelete}
      />

      <EditPackageDialog
        pkg={editingPkg as unknown as ManagerPackage | null}
        open={Boolean(editingPkg)}
        onOpenChange={(open) => {
          if (!open) setEditingPkg(null);
        }}
        email={editingPkg?.businessId?.email}
        onSuccess={reloadPackages}
      />
    </div>
  );
}
