"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { PackageOpen, Plus, TriangleAlert } from "lucide-react";

import type { ManagerPackage } from "@/lib/package-options";
import { useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import PackageStats from "@/components/dashboard/PackageStats";
import AddPackageDialog from "@/components/dashboard/manager/AddPackageDialog";
import ManagerPackageCard from "@/components/dashboard/manager/ManagerPackageCard";

type TabType = "all" | "published" | "draft" | "unavailable";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const tabs: { label: string; value: TabType }[] = [
  { label: "All", value: "all" },
  { label: "Published", value: "published" },
  { label: "Draft", value: "draft" },
  { label: "Unavailable", value: "unavailable" },
];

async function fetchPackages(email: string) {
  const response = await fetch(
    `${API_URL}/packages/my-packages?email=${encodeURIComponent(email)}`,
    {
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
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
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
            err instanceof Error ? err.message : "Something went wrong."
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
      const isActive = (
        pkg as ManagerPackage & { isActive?: boolean }
      ).isActive;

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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-4xl font-bold text-[#302821]">
            My Catering Packages
          </h2>
          <p className="mt-2 text-sm text-[#6F655B]">
            Manage your catering packages and track their availability.
          </p>
        </div>

        <Button
          type="button"
          onClick={() => setIsAddOpen(true)}
          className="h-11 cursor-pointer gap-2 rounded-xl bg-[#B77945] px-5 font-semibold text-white shadow-none hover:bg-[#98663A]"
        >
          <Plus size={17} />
          Add Package
        </Button>
      </div>

      {/* Statistics */}
      <PackageStats packages={packages ?? []} />

      {/* Table Container */}
      <div className="overflow-hidden rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] shadow-[0_8px_30px_rgba(48,40,33,0.04)]">
        {/* Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#E9DFD1] p-4">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setActiveTab(tab.value)}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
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
        {!displayError && packages !== null && filteredPackages.length === 0 && (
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
          <div className="w-full overflow-x-auto">
            <Table className="min-w-[850px]">
              <TableHeader>
                <TableRow className="border-[#E9DFD1] bg-[#F7F5EF] hover:bg-[#F7F5EF]">
                  <TableHead className="pl-5">Package</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Price / Person</TableHead>
                  <TableHead>Guests</TableHead>
                  <TableHead>Menu</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="pr-5 text-right">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {filteredPackages.map((pkg) => (
                  <ManagerPackageCard key={pkg._id} pkg={pkg} />
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      <AddPackageDialog
        open={isAddOpen}
        onOpenChange={setIsAddOpen}
        email={email}
        onSuccess={loadPackages}
      />
    </div>
  );
}
