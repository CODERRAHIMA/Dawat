"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  ClipboardList,
  Package,
  ReceiptText,
  Wallet,
} from "lucide-react";
import { getAuthHeaders, useSession } from "@/lib/auth-client";
import PackageStats, {
  type StatCardItem,
} from "@/components/dashboard/PackageStats";
import RevenueAreaChartCard, {
  type RevenuePoint,
} from "@/components/dashboard/shared/RevenueAreaChartCard";
import StatusDonutChartCard from "@/components/dashboard/shared/StatusDonutChartCard";
import { API_BASE } from "@/components/dashboard/manager/bookings/booking.constants";

interface ManagerOverviewData {
  summary: {
    totalPackages: number;
    totalBookingRequests: number;
    confirmedBookings: number;
    completedEvents: number;
    totalRevenue: number;
    successfulTransactions: number;
    awaitingPaymentCount: number;
  };
  statusDistribution: { status: string; count: number }[];
  monthlyRevenue: RevenuePoint[];
  popularPackages: {
    _id: string;
    packageName: string;
    bookings: number;
    guests: number;
    revenue: number;
  }[];
  awaitingBookings: {
    _id: string;
    packageName: string;
    customerName: string;
    eventDate: string;
    guestCount: number;
    totalAmount: number;
  }[];
}

export default function ManagerOverviewPage() {
  const { data: session, isPending: isSessionPending } = useSession();
  const managerId = session?.user?.id ?? "";

  const [data, setData] = useState<ManagerOverviewData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    if (isSessionPending || !managerId) return;

    let active = true;

    const loadOverview = async () => {
      try {
        const authHeaders = await getAuthHeaders();
        const res = await fetch(`${API_BASE}/analytics/manager/${managerId}`, {
          headers: { ...authHeaders },
          cache: "no-store",
        });

        const json = await res.json();
        if (!res.ok) {
          throw new Error(json?.message || "Failed to load manager overview.");
        }
        if (active) setData(json.data);
      } catch (err) {
        if (active) {
          setErrorText(
            err instanceof Error
              ? err.message
              : "Failed to load manager overview.",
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
  }, [managerId, isSessionPending]);

  const stats: StatCardItem[] = useMemo(() => {
    const summary = data?.summary;
    return [
      {
        title: "Catering Packages",
        value: summary?.totalPackages ?? 0,
        description: "Packages in your business",
        icon: Package,
        iconBg: "bg-[#F5EBDD]",
        iconColor: "text-[#A66B37]",
      },
      {
        title: "Booking Requests",
        value: summary?.totalBookingRequests ?? 0,
        description: "All requests received",
        icon: ClipboardList,
        iconBg: "bg-[#FDF0DD]",
        iconColor: "text-[#B77945]",
      },
      {
        title: "Confirmed Bookings",
        value: summary?.confirmedBookings ?? 0,
        description: "Confirmed and active events",
        icon: CalendarCheck2,
        iconBg: "bg-[#EEEAE5]",
        iconColor: "text-[#6F655B]",
      },
      {
        title: "Completed Events",
        value: summary?.completedEvents ?? 0,
        description: "Finished catering events",
        icon: CheckCircle2,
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
            Manager Overview
          </h1>
          <p className="mt-1 text-sm text-[#6F655B]">
            Track catering packages, event pipeline, revenue trends, and pending
            settlements.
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
                ৳{(data?.summary.totalRevenue ?? 0).toLocaleString("en-US")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] px-4 py-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#F5EBDD] text-[#A66B37]">
              <ReceiptText size={18} />
            </span>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-[#81776D]">
                Successful Txns
              </p>
              <p className="font-serif text-xl font-bold text-[#302821]">
                {data?.summary.successfulTransactions ?? 0}
              </p>
            </div>
          </div>
        </div>
      </div>

      <PackageStats items={stats} ariaLabel="Manager overview statistics" />

      {errorText && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorText}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <RevenueAreaChartCard
            title="Revenue & Booking Trends"
            subtitle="Monthly verified payments received"
            data={data?.monthlyRevenue ?? []}
          />
        </div>
        <div className="lg:col-span-2">
          <StatusDonutChartCard
            title="Booking Status Distribution"
            subtitle="Breakdown across all incoming requests"
            items={statusChartItems}
          />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="overflow-hidden rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7]">
          <div className="flex items-center justify-between border-b border-[#E9DFD1] bg-[#F5EBDD]/60 px-5 py-4">
            <h2 className="font-serif text-lg font-bold text-[#302821]">
              Most Popular Packages
            </h2>
            <Link
              href="/dashboard/manager/packages"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#B77945] hover:underline"
            >
              Manage
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {isSessionPending || isLoading ? (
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
                      {pkg.bookings} bookings · {pkg.guests} total guests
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

        <section className="overflow-hidden rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7]">
          <div className="flex items-center justify-between border-b border-[#E9DFD1] bg-[#F5EBDD]/60 px-5 py-4">
            <h2 className="font-serif text-lg font-bold text-[#302821]">
              Completed Events Awaiting Payment
            </h2>
            <Link
              href="/dashboard/manager/payments"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#B77945] hover:underline"
            >
              View Payments
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {isSessionPending || isLoading ? (
            <div className="p-4">
              <div className="h-24 animate-pulse rounded-xl bg-[#EFE8DB]" />
            </div>
          ) : (data?.awaitingBookings ?? []).length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-[#6F655B]">
              All completed events have been settled.
            </p>
          ) : (
            <div className="divide-y divide-[#EFE8DB]">
              {(data?.awaitingBookings ?? []).map((booking) => (
                <div
                  key={booking._id}
                  className="flex items-center justify-between gap-3 px-5 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate font-serif text-base font-bold text-[#302821]">
                      {booking.packageName}
                    </p>
                    <p className="text-xs text-[#6F655B]">
                      {booking.customerName} · {booking.guestCount} guests
                    </p>
                  </div>
                  <span className="shrink-0 font-serif text-base font-bold text-[#8F5A2C]">
                    ৳{booking.totalAmount.toLocaleString("en-US")}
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
