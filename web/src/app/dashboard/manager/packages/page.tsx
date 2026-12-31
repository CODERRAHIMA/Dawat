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
  Package,
  PackageOpen,
  Pencil,
  Plus,
  Trash2,
  TriangleAlert,
} from "lucide-react";

import type { ManagerPackage } from "@/lib/package-options";
import { getAuthHeaders, useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import AddPackageDialog from "@/components/dashboard/manager/packages/AddPackageDialog";
import ManagerPackageCard from "@/components/dashboard/manager/packages/ManagerPackageCard";
import EditPackageDialog from "@/components/dashboard/manager/packages/EditPackageDialog";
import DeletePackageDialog from "@/components/dashboard/manager/packages/DeletePackageDialog";
import PackageStats, {
  type StatCardItem,
} from "@/components/dashboard/PackageStats";

type TabType = "all" | "published" | "draft" | "unavailable";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const tabs: { label: string; value: TabType }[] = [
  { label: "All", value: "all" },
  { label: "Published", value: "published" },
  { label: "Draft", value: "draft" },
  { label: "Unavailable", value: "unavailable" },
];

async function fetchPackages(email: string) {
  const authHeaders = await getAuthHeaders();
  const response = await fetch(
    `${API_URL}/packages/my-packages?email=${encodeURIComponent(email)}`,
    {
      headers: { ...authHeaders },
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error("Failed to load packages.");
  }

  const result = await response.json();

  if (!result.success) {
    throw new Error(result.message || "Unable to load packages.");
  }

  return (result.data ?? []) as ManagerPackage[];
}

export default function ManagerPackages() {
  const [packages, setPackages] = useState<ManagerPackage[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>("all");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingPkg, setEditingPkg] = useState<ManagerPackage | null>(null);
  const [deletingPkg, setDeletingPkg] = useState<ManagerPackage | null>(null);

  const { data: session, isPending } = useSession();
  const email = session?.user.email;
  const missingEmailError =
    !isPending && !email ? "Manager email is required." : null;
  const displayError = error ?? missingEmailError;

  const loadPackages = useCallback(async () => {
    if (!email) return;

    try {
      setError(null);
      setPackages(await fetchPackages(email));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  }, [email]);

  useEffect(() => {
    let cancelled = false;

    if (isPending) return;

    if (!email) return;

    fetchPackages(email)
      .then((data) => {
        if (!cancelled) setPackages(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Something went wrong.",
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [email, isPending]);

  const filteredPackages = useMemo(() => {
    if (!packages) return [];

    return packages.filter((pkg) => {
      const isActive = (pkg as ManagerPackage & { isActive?: boolean })
        .isActive;

      switch (activeTab) {
        case "published":
          return pkg.status === "PUBLISHED" && isActive !== false;

        case "draft":
          return pkg.status === "DRAFT";

        case "unavailable":
          return pkg.status === "PUBLISHED" && isActive === false;

        default:
          return true;
      }
    });
  }, [packages, activeTab]);

  const packageStats: StatCardItem[] = useMemo(() => {
    const list = packages ?? [];

    return [
      {
        title: "Total Packages",
        value: list.length,
        description: "All your catering packages",
        icon: Package,
        iconBg: "bg-[#F5EBDD]",
        iconColor: "text-[#A66B37]",
      },
      {
        title: "Published",
        value: list.filter(
          (pkg) => pkg.status === "PUBLISHED" && pkg.isActive !== false,
        ).length,
        description: "Currently available packages",
        icon: CheckCircle2,
        iconBg: "bg-[#E8F0E5]",
        iconColor: "text-[#557A48]",
      },
      {
        title: "Draft",
        value: list.filter((pkg) => pkg.status === "DRAFT").length,
        description: "Waiting to be published",
        icon: FileEdit,
        iconBg: "bg-[#FDF0DD]",
        iconColor: "text-[#B77945]",
      },
      {
        title: "Unavailable",
        value: list.filter(
          (pkg) => pkg.status === "PUBLISHED" && pkg.isActive === false,
        ).length,
        description: "Currently hidden packages",
        icon: EyeOff,
        iconBg: "bg-[#EEEAE5]",
        iconColor: "text-[#81776D]",
      },
    ];
  }, [packages]);

  return (
    <div className="min-w-0 space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 className="font-serif text-3xl font-bold text-[#302821] sm:text-4xl">
            My Catering Packages
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-[#6F655B]">
            Manage your catering packages and track their availability.
          </p>
        </div>

        <Button
          type="button"
          onClick={() => setIsAddOpen(true)}
          className="h-10 w-full shrink-0 cursor-pointer gap-2 rounded-xl bg-[#B77945] px-4 font-semibold text-white shadow-none hover:bg-[#98663A] sm:h-11 sm:w-auto sm:px-5"
        >
          <Plus size={17} />
          Add Package
        </Button>
      </div>

      {/* Statistics */}
      <PackageStats items={packageStats} ariaLabel="Package statistics" />

      {/* Table Container */}
      <div className="min-w-0 overflow-hidden rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] shadow-[0_8px_30px_rgba(48,40,33,0.04)]">
        {/* Tabs */}
        <div className="flex gap-2 overflow-x-auto border-b border-[#E9DFD1] p-3 sm:flex-wrap sm:overflow-visible sm:p-4">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setActiveTab(tab.value)}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors sm:px-4 sm:py-2 sm:text-sm ${
                activeTab === tab.value
                  ? "border-[#302821] bg-[#302821] text-white"
                  : "border-[#E9DFD1] bg-white text-[#6F655B] hover:bg-[#F7F5EF]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Error */}
        {displayError && (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <TriangleAlert size={34} className="text-[#B5472E]" />
            <h3 className="mt-3 font-serif text-lg font-bold text-[#302821]">
              Unable to load packages
            </h3>
            <p className="mt-1 text-sm text-[#6F655B]">{displayError}</p>
            <Button
              onClick={loadPackages}
              variant="outline"
              className="mt-5 rounded-xl border-[#E9DFD1]"
            >
              Try again
            </Button>
          </div>
        )}

        {/* Loading */}
        {!displayError && packages === null && (
          <div className="space-y-4 p-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="flex items-center gap-4">
                <Skeleton className="size-12 rounded-lg bg-[#E9DFD1]" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/3 bg-[#E9DFD1]" />
                  <Skeleton className="h-3 w-1/5 bg-[#E9DFD1]" />
                </div>
                <Skeleton className="h-7 w-20 rounded-full bg-[#E9DFD1]" />
              </div>
            ))}
          </div>
        )}

        {/* Empty */}
        {!displayError &&
          packages !== null &&
          filteredPackages.length === 0 && (
            <div className="flex flex-col items-center px-6 py-16 text-center">
              <PackageOpen size={36} className="text-[#B77945]" />

              <h3 className="mt-3 font-serif text-lg font-bold text-[#302821]">
                No packages found
              </h3>

              <p className="mt-1 text-sm text-[#6F655B]">
                There are no packages in this category yet.
              </p>
            </div>
          )}

        {/* Table */}
        {!displayError && filteredPackages.length > 0 && (
          <>
            <div className="grid gap-3 p-3 md:hidden">
              {filteredPackages.map((pkg) => (
                <article
                  key={pkg._id}
                  className="min-w-0 rounded-xl border border-[#E9DFD1] bg-white p-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-[#F5EBDD]">
                      {pkg.images?.[0] ? (
                        <Image
                          src={pkg.images[0]}
                          alt={pkg.name}
                          fill
                          unoptimized
                          sizes="56px"
                          className="object-cover"
                        />
                      ) : (
                        <ImageOff
                          size={18}
                          className="absolute inset-0 m-auto text-[#B77945]"
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-[#302821]">
                        {pkg.name}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-xs text-[#81776D]">
                        {pkg.shortDescription}
                      </p>
                      <p className="mt-1 text-xs text-[#6F655B]">
                        {pkg.category}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2 border-t border-[#E9DFD1] pt-3 text-xs">
                    <div>
                      <p className="text-[#81776D]">Price</p>
                      <p className="mt-0.5 font-semibold text-[#302821]">
                        ৳{pkg.pricePerPerson.toLocaleString("en-BD")}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#81776D]">Guests</p>
                      <p className="mt-0.5 font-semibold text-[#302821]">
                        {pkg.minGuests}
                        {pkg.maxGuests ? ` – ${pkg.maxGuests}` : "+"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#81776D]">Menu</p>
                      <p className="mt-0.5 font-semibold text-[#302821]">
                        {pkg.menuItems?.length ?? 0} items
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-[#E9DFD1] pt-3">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                        pkg.status === "DRAFT"
                          ? "bg-[#F5EBDD] text-[#8F5A2C]"
                          : pkg.isActive
                            ? "bg-[#EDF3E4] text-[#526B35]"
                            : "bg-[#FCE8E6] text-[#B5472E]"
                      }`}
                    >
                      {pkg.status === "DRAFT"
                        ? "Draft"
                        : pkg.isActive
                          ? "Published"
                          : "Unavailable"}
                    </span>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/packages/${pkg._id}`}
                        aria-label={`View ${pkg.name} details`}
                        className="inline-flex size-9 items-center justify-center rounded-lg border border-[#E9DFD1] text-[#6F655B]"
                      >
                        <Eye size={16} />
                      </Link>

                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        title="Edit package"
                        aria-label={`Edit ${pkg.name}`}
                        onClick={() => setEditingPkg(pkg)}
                        className="size-9 rounded-lg border-[#E9DFD1]"
                      >
                        <Pencil size={15} />
                      </Button>

                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        title="Delete package"
                        aria-label={`Delete ${pkg.name}`}
                        onClick={() => setDeletingPkg(pkg)}
                        className="size-9 rounded-lg border-[#E9DFD1]"
                      >
                        <Trash2 size={15} />
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <div className="hidden w-full overflow-x-auto md:block">
              <Table className="min-w-[850px]">
                <TableHeader>
                  <TableRow className="border-[#E9DFD1] bg-[#F7F5EF] hover:bg-[#F7F5EF]">
                    <TableHead className="pl-5">Package</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Price / Person</TableHead>
                    <TableHead>Guests</TableHead>
                    <TableHead>Menu</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="pr-5 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {filteredPackages.map((pkg) => (
                    <ManagerPackageCard
                      key={pkg._id}
                      pkg={pkg}
                      onEdit={setEditingPkg}
                      onDelete={setDeletingPkg}
                    />
                  ))}
                </TableBody>
              </Table>
            </div>
          </>
        )}
      </div>

      <AddPackageDialog
        open={isAddOpen}
        onOpenChange={setIsAddOpen}
        email={email}
        onSuccess={loadPackages}
      />
      <EditPackageDialog
        pkg={editingPkg}
        open={Boolean(editingPkg)}
        onOpenChange={(open) => {
          if (!open) setEditingPkg(null);
        }}
        email={email}
        onSuccess={loadPackages}
      />

      <DeletePackageDialog
        pkg={deletingPkg}
        open={Boolean(deletingPkg)}
        onOpenChange={(open) => {
          if (!open) setDeletingPkg(null);
        }}
        email={email}
        onSuccess={loadPackages}
      />
    </div>
  );
}
