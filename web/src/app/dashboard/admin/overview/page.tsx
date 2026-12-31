"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardList,
  Package,
  ReceiptText,
  Users,
  Wallet,
} from "lucide-react";
import PackageStats, {
  type StatCardItem,
} from "@/components/dashboard/PackageStats";
import RevenueAreaChartCard, {
  type RevenuePoint,
} from "@/components/dashboard/shared/RevenueAreaChartCard";
import StatusDonutChartCard from "@/components/dashboard/shared/StatusDonutChartCard";
import { API_BASE } from "@/components/dashboard/manager/bookings/booking.constants";
import { getAuthHeaders } from "@/lib/auth-client";

interface AdminOverviewData {
  summary: {
    totalCustomers: number;
    totalManagers: number;
    totalPackages: number;
    totalBookings: number;
    totalCompletedEvents: number;
    totalRevenueReceived: number;
    successfulTransactions: number;
    awaitingPaymentCount: number;
  };
  statusDistribution: { status: string; count: number }[];
  monthlyRevenue: RevenuePoint[];
  managerStats: {
    businessName: string;
    totalBookings: number;
    completedBookings: number;
    bookedValue: number;
  }[];
  popularPackages: {
    _id: string;
    packageName: string;
    bookings: number;
    revenue: number;
  }[];
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadOverview = async () => {
      try {
        const authHeaders = await getAuthHeaders();
        const res = await fetch(`${API_BASE}/analytics/admin`, {
          headers: { ...authHeaders },
          cache: "no-store",
        });

        const json = await res.json();
        if (!res.ok) {
          throw new Error(json?.message || "Failed to load admin overview.");
        }
        if (active) setData(json.data);
      } catch (err) {
        if (active) {
          setErrorText(
            err instanceof Error
              ? err.message
              : "Failed to load admin overview.",
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void loadOverview();

    return () => {
      active = false;
    };
  }, []);

  const stats: StatCardItem[] = useMemo(() => {
    const summary = data?.summary;
    return [
      {
        title: "Registered Customers",
        value: summary?.totalCustomers ?? 0,
        description: "Customer accounts on platform",
        icon: Users,
        iconBg: "bg-[#F5EBDD]",
        iconColor: "text-[#A66B37]",
      },
      {
        title: "Catering Managers",
        value: summary?.totalManagers ?? 0,
        description: "Active manager accounts",
        icon: Building2,
        iconBg: "bg-[#FDF0DD]",
        iconColor: "text-[#B77945]",
      },
      {
        title: "Catering Packages",
        value: summary?.totalPackages ?? 0,
        description: "Published, hidden, and draft",
        icon: Package,
        iconBg: "bg-[#EEEAE5]",
        iconColor: "text-[#6F655B]",
      },
      {
        title: "Total Bookings",
        value: summary?.totalBookings ?? 0,
        description: `${summary?.totalCompletedEvents ?? 0} completed events`,
        icon: ClipboardList,
        iconBg: "bg-[#E8F0E5]",
        iconColor: "text-[#557A48]",
      },
    ];
  }, [data]);

  const statusChartItems = useMemo(
    () =>
      (data?.statusDistribution ?? []).map((row) => ({
        label: row.status.replace("_", " "),
        value: row.count,
      })),
    [data],
  );

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#302821] sm:text-3xl">
            Admin Overview
          </h1>
          <p className="mt-1 text-sm text-[#6F655B]">
            Platform-wide analytics for customers, managers, catering packages,
            bookings, and verified revenue.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-3 rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] px-4 py-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F0E5] text-[#557A48]">
              <Wallet size={18} />
            </span>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-[#81776D]">
                Total Revenue Received
              </p>
              <p className="font-serif text-xl font-bold text-[#302821]">
                ৳
                {(data?.summary.totalRevenueReceived ?? 0).toLocaleString(
                  "en-US",
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] px-4 py-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#F5EBDD] text-[#A66B37]">
              <CheckCircle2 size={18} />
            </span>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-[#81776D]">
                Completed Events
              </p>
              <p className="font-serif text-xl font-bold text-[#302821]">
                {data?.summary.totalCompletedEvents ?? 0}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] px-4 py-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#EEEAE5] text-[#6F655B]">
              <ReceiptText size={18} />
            </span>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-[#81776D]">
                Awaiting Payment
              </p>
              <p className="font-serif text-xl font-bold text-[#302821]">
                {data?.summary.awaitingPaymentCount ?? 0}
              </p>
            </div>
          </div>
        </div>
      </div>

      <PackageStats items={stats} ariaLabel="Admin platform statistics" />

      {errorText && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorText}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <RevenueAreaChartCard
            title="Platform Revenue Trends"
            subtitle="Monthly verified Stripe payments across all businesses"
            data={data?.monthlyRevenue ?? []}
          />
        </div>
        <div className="lg:col-span-2">
          <StatusDonutChartCard
            title="Booking Status Distribution"
            subtitle="Platform-wide booking stage breakdown"
            items={statusChartItems}
          />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="overflow-hidden rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7]">
          <div className="flex items-center justify-between border-b border-[#E9DFD1] bg-[#F5EBDD]/60 px-5 py-4">
            <h2 className="font-serif text-lg font-bold text-[#302821]">
              Manager-Wise Bookings
            </h2>
            <Link
              href="/dashboard/admin/bookings"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#B77945] hover:underline"
            >
              All Bookings
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {isLoading ? (
            <div className="p-4">
              <div className="h-24 animate-pulse rounded-xl bg-[#EFE8DB]" />
            </div>
          ) : (data?.managerStats ?? []).length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-[#6F655B]">
              No manager booking records yet.
            </p>
          ) : (
            <div className="divide-y divide-[#EFE8DB]">
              {(data?.managerStats ?? []).map((row) => (
                <div
                  key={row.businessName}
                  className="flex items-center justify-between gap-3 px-5 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate font-serif text-base font-bold text-[#302821]">
                      {row.businessName}
                    </p>
                    <p className="text-xs text-[#6F655B]">
                      {row.totalBookings} bookings · {row.completedBookings}{" "}
                      completed
                    </p>
                  </div>
                  <span className="shrink-0 font-serif text-base font-bold text-[#8F5A2C]">
                    ৳{row.bookedValue.toLocaleString("en-US")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="overflow-hidden rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7]">
          <div className="flex items-center justify-between border-b border-[#E9DFD1] bg-[#F5EBDD]/60 px-5 py-4">
            <h2 className="font-serif text-lg font-bold text-[#302821]">
              Most Popular Packages
            </h2>
            <Link
              href="/dashboard/admin/packages"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#B77945] hover:underline"
            >
              Manage Packages
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {isLoading ? (
            <div className="p-4">
              <div className="h-24 animate-pulse rounded-xl bg-[#EFE8DB]" />
            </div>
          ) : (data?.popularPackages ?? []).length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-[#6F655B]">
              No active package bookings yet.
            </p>
          ) : (
            <div className="divide-y divide-[#EFE8DB]">
              {(data?.popularPackages ?? []).map((pkg) => (
                <div
                  key={pkg._id}
                  className="flex items-center justify-between gap-3 px-5 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate font-serif text-base font-bold text-[#302821]">
                      {pkg.packageName}
                    </p>
                    <p className="text-xs text-[#6F655B]">
                      {pkg.bookings} bookings
                    </p>
                  </div>
                  <span className="shrink-0 font-serif text-base font-bold text-[#8F5A2C]">
                    ৳{pkg.revenue.toLocaleString("en-US")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
