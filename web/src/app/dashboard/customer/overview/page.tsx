"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  ClipboardList,
  Clock,
  Wallet,
} from "lucide-react";
import { getAuthHeaders, useSession } from "@/lib/auth-client";
import PackageStats, {
  type StatCardItem,
} from "@/components/dashboard/PackageStats";
import StatusDonutChartCard from "@/components/dashboard/shared/StatusDonutChartCard";
import { STATUS_BADGE } from "@/components/dashboard/customer/bookings/customer-booking.constants";
import {
  API_BASE,
  type BookingStatus,
} from "@/components/dashboard/manager/bookings/booking.constants";

interface RecentCustomerBooking {
  _id: string;
  packageName: string;
  category: string;
  eventDate: string;
  guestCount: number;
  totalAmount: number;
  status: BookingStatus;
  paymentStatus: "UNPAID" | "PAID";
}

interface CustomerOverviewData {
  summary: {
    totalBookings: number;
    pendingRequests: number;
    confirmedBookings: number;
    completedEvents: number;
    totalAmountPaid: number;
  };
  statusDistribution: { status: string; count: number }[];
  recentBookings: RecentCustomerBooking[];
}

export default function CustomerOverviewPage() {
  const { data: session, isPending: isSessionPending } = useSession();
  const customerId = session?.user?.id ?? "";
  const customerName = session?.user?.name || "Customer";

  const [data, setData] = useState<CustomerOverviewData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    if (isSessionPending || !customerId) return;

    let active = true;

    const loadOverview = async () => {
      try {
        const authHeaders = await getAuthHeaders();
        const res = await fetch(
          `${API_BASE}/analytics/customer/${customerId}`,
          {
            headers: { ...authHeaders },
            cache: "no-store",
          },
        );
        const json = await res.json();

        if (!res.ok) {
          throw new Error(json?.message || "Failed to load overview.");
        }

        if (active) {
          setData(json.data);
        }
      } catch (err) {
        if (active) {
          setErrorText(
            err instanceof Error ? err.message : "Failed to load overview.",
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
  }, [customerId, isSessionPending]);

  const stats: StatCardItem[] = useMemo(() => {
    const summary = data?.summary;
    return [
      {
        title: "Total Bookings",
        value: summary?.totalBookings ?? 0,
        description: "All requests submitted",
        icon: ClipboardList,
        iconBg: "bg-[#F5EBDD]",
        iconColor: "text-[#A66B37]",
      },
      {
        title: "Pending Requests",
        value: summary?.pendingRequests ?? 0,
        description: "Waiting for manager review",
        icon: Clock,
        iconBg: "bg-[#FDF0DD]",
        iconColor: "text-[#B77945]",
      },
      {
        title: "Confirmed Bookings",
        value: summary?.confirmedBookings ?? 0,
        description: "Accepted and active events",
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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#302821] sm:text-3xl">
            Welcome back, {customerName}
          </h1>
          <p className="mt-1 text-sm text-[#6F655B]">
            Overview of your catering requests, active events, and completed
            payments.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] px-4 py-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F0E5] text-[#557A48]">
            <Wallet size={18} />
          </span>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#81776D]">
              Total Amount Paid
            </p>
            <p className="font-serif text-xl font-bold text-[#302821]">
              ৳{(data?.summary.totalAmountPaid ?? 0).toLocaleString("en-US")}
            </p>
          </div>
        </div>
      </div>

      <PackageStats items={stats} ariaLabel="Customer overview statistics" />

      {errorText && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorText}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <StatusDonutChartCard
            title="Booking Status Breakdown"
            subtitle="Distribution across all your catering bookings"
            items={statusChartItems}
            emptyText="Submit a booking request to see status analytics."
          />
        </div>

        <section className="overflow-hidden rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] lg:col-span-3">
          <div className="flex items-center justify-between border-b border-[#E9DFD1] bg-[#F5EBDD]/60 px-5 py-4">
            <div>
              <h2 className="font-serif text-lg font-bold text-[#302821]">
                Recent Bookings
              </h2>
              <p className="text-xs text-[#6F655B]">
                Your latest 5 catering requests
              </p>
            </div>
            <Link
              href="/dashboard/customer/bookings"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#B77945] hover:underline"
            >
              View All
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {isSessionPending || isLoading ? (
            <div className="space-y-3 p-4">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-16 animate-pulse rounded-xl bg-[#EFE8DB]"
                />
              ))}
            </div>
          ) : (data?.recentBookings ?? []).length === 0 ? (
            <div className="px-5 py-12 text-center text-sm text-[#6F655B]">
              No bookings yet.{" "}
              <Link
                href="/dashboard/customer/packages"
                className="font-semibold text-[#B77945] underline"
              >
                Explore packages
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-[#EFE8DB]">
              {(data?.recentBookings ?? []).map((booking) => (
                <Link
                  key={booking._id}
                  href={`/dashboard/customer/bookings/${booking._id}`}
                  className="flex flex-col gap-2 px-5 py-3.5 transition hover:bg-[#F5EBDD]/30 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate font-serif text-base font-bold text-[#302821]">
                      {booking.packageName}
                    </p>
                    <p className="text-xs text-[#6F655B]">
                      {booking.guestCount} guests ·{" "}
                      {new Date(booking.eventDate).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE[booking.status]}`}
                    >
                      {booking.status.replace("_", " ")}
                    </span>
                    <span className="font-serif text-base font-bold text-[#8F5A2C]">
                      ৳{booking.totalAmount.toLocaleString("en-US")}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
