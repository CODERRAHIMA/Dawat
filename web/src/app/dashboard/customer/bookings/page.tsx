"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock,
  CreditCard,
  Eye,
  MapPin,
  Users,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";
import PackageStats, {
  type StatCardItem,
} from "@/components/dashboard/PackageStats";
import BookingDetailsModal from "@/components/dashboard/manager/bookings/BookingDetailsModal";
import CancelBookingDialog from "@/components/dashboard/customer/bookings/CancelBookingDialog";
import {
  API_BASE,
  type BookingItem,
  type BookingStatus,
} from "@/components/dashboard/manager/bookings/booking.constants";

type CustomerBookingTab = "ALL" | "PENDING" | "ACTIVE" | "COMPLETED" | "CLOSED";

const CUSTOMER_TABS: { label: string; value: CustomerBookingTab }[] = [
  { label: "All", value: "ALL" },
  { label: "Pending", value: "PENDING" },
  { label: "Active", value: "ACTIVE" },
  { label: "Completed", value: "COMPLETED" },
  { label: "Cancelled / Rejected", value: "CLOSED" },
];

const PROGRESS_STEPS: { status: BookingStatus; label: string }[] = [
  { status: "PENDING", label: "Pending" },
  { status: "CONFIRMED", label: "Confirmed" },
  { status: "PREPARATION", label: "Preparation" },
  { status: "IN_PROGRESS", label: "In Progress" },
  { status: "COMPLETED", label: "Completed" },
];

const STATUS_BADGE: Record<BookingStatus, string> = {
  PENDING: "bg-[#FDF0DD] text-[#B77945]",
  CONFIRMED: "bg-[#F5EBDD] text-[#8F5A2C]",
  PREPARATION: "bg-[#FDF0DD] text-[#B77945]",
  IN_PROGRESS: "bg-sky-100 text-sky-800",
  COMPLETED: "bg-[#E8F0E5] text-[#557A48]",
  REJECTED: "bg-red-100 text-red-700",
  CANCELLED: "bg-[#EEEAE5] text-[#6F655B]",
};

export default function CustomerBookingsPage() {
  const { data: session, isPending: isSessionPending } = useSession();
  const customerId = session?.user?.id ?? "";

  const [allBookings, setAllBookings] = useState<BookingItem[]>([]);
  const [activeTab, setActiveTab] = useState<CustomerBookingTab>("ALL");
  const [isLoading, setIsLoading] = useState(true);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [detailsBooking, setDetailsBooking] = useState<BookingItem | null>(
    null,
  );
  const [cancellingBooking, setCancellingBooking] =
    useState<BookingItem | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  const reloadBookings = useCallback(async () => {
    if (!customerId) return;
    try {
      const res = await fetch(`${API_BASE}/bookings/customer/${customerId}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.message || "Failed to load your bookings.");
      }
      setAllBookings(Array.isArray(json?.data) ? json.data : []);
    } catch (err) {
      setNotice({
        type: "error",
        text:
          err instanceof Error ? err.message : "Failed to load your bookings.",
      });
    } finally {
      setIsLoading(false);
    }
  }, [customerId]);

  useEffect(() => {
    if (isSessionPending || !customerId) return;

    let active = true;

    const loadInitial = async () => {
      try {
        const res = await fetch(`${API_BASE}/bookings/customer/${customerId}`, {
          cache: "no-store",
        });
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json?.message || "Failed to load your bookings.");
        }
        if (active) {
          setAllBookings(Array.isArray(json?.data) ? json.data : []);
        }
      } catch (err) {
        if (active) {
          setNotice({
            type: "error",
            text:
              err instanceof Error
                ? err.message
                : "Failed to load your bookings.",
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
  }, [customerId, isSessionPending]);

  const bookings = useMemo(() => {
    return allBookings.filter((b) => {
      if (activeTab === "PENDING") return b.status === "PENDING";
      if (activeTab === "ACTIVE") {
        return ["CONFIRMED", "PREPARATION", "IN_PROGRESS"].includes(b.status);
      }
      if (activeTab === "COMPLETED") return b.status === "COMPLETED";
      if (activeTab === "CLOSED") {
        return ["CANCELLED", "REJECTED"].includes(b.status);
      }
      return true;
    });
  }, [allBookings, activeTab]);

  const bookingStats: StatCardItem[] = useMemo(
    () => [
      {
        title: "Total Bookings",
        value: allBookings.length,
        description: "All catering requests submitted",
        icon: ClipboardList,
        iconBg: "bg-[#F5EBDD]",
        iconColor: "text-[#A66B37]",
      },
      {
        title: "Pending",
        value: allBookings.filter((b) => b.status === "PENDING").length,
        description: "Awaiting manager approval",
        icon: Clock,
        iconBg: "bg-[#FDF0DD]",
        iconColor: "text-[#B77945]",
      },
      {
        title: "Completed",
        value: allBookings.filter((b) => b.status === "COMPLETED").length,
        description: "Events finished and ready to settle",
        icon: CheckCircle2,
        iconBg: "bg-[#E8F0E5]",
        iconColor: "text-[#557A48]",
      },
      {
        title: "Cancelled",
        value: allBookings.filter((b) =>
          ["CANCELLED", "REJECTED"].includes(b.status),
        ).length,
        description: "Cancelled or declined requests",
        icon: XCircle,
        iconBg: "bg-[#EEEAE5]",
        iconColor: "text-[#81776D]",
      },
    ],
    [allBookings],
  );

  const handleConfirmCancel = async () => {
    if (!cancellingBooking || !customerId) return;

    setIsCancelling(true);
    setCancelError(null);
    setNotice(null);

    try {
      const res = await fetch(
        `${API_BASE}/bookings/${cancellingBooking._id}/cancel`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ customerId }),
        },
      );
      const json = await res.json();

      if (!res.ok) {
        setCancelError(json?.message || "Could not cancel booking.");
        return;
      }

      const pkgName = cancellingBooking.packageName;
      setCancellingBooking(null);
      setNotice({
        type: "success",
        text: `Cancelled booking request for "${pkgName}".`,
      });
      await reloadBookings();
    } catch {
      setCancelError("Network error while cancelling booking.");
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <div className="w-full space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-[#302821] sm:text-3xl">
          My Bookings
        </h1>
        <p className="mt-1 text-sm text-[#6F655B]">
          Track your catering event progress, cancel pending requests, and pay
          the full balance once your event is completed.
        </p>
      </div>

      <PackageStats items={bookingStats} ariaLabel="My booking statistics" />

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

      {/* Filter Tabs */}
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

      {isSessionPending || isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-40 animate-pulse rounded-2xl border border-[#E9DFD1] bg-[#EFE8DB]/60"
            />
          ))}
        </div>
      ) : !customerId ? (
        <div className="rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] p-8 text-center text-sm text-[#6F655B]">
          Please sign in as a customer to view your bookings.
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] px-6 py-16 text-center">
          <ClipboardList className="mx-auto h-9 w-9 text-[#B77945]" />
          <p className="mt-3 font-serif text-lg font-semibold text-[#302821]">
            No bookings found
          </p>
          <p className="mt-1 text-sm text-[#6F655B]">
            Explore catering packages to submit your first event request.
          </p>
          <Button className="mt-5 bg-[#B77945] text-white hover:bg-[#98663A]">
            <Link href="/dashboard/customer/packages">Explore Packages</Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const currentStepIndex = PROGRESS_STEPS.findIndex(
              (s) => s.status === booking.status,
            );
            const canPay =
              booking.status === "COMPLETED" &&
              booking.paymentStatus === "UNPAID";

            return (
              <article
                key={booking._id}
                className="space-y-4 rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] p-5"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/packages/${booking.packageId}`}
                        className="font-serif text-lg font-bold text-[#302821] transition hover:text-[#B77945] hover:underline"
                      >
                        {booking.packageName}
                      </Link>
                      <span className="rounded-full bg-[#F5EBDD] px-2.5 py-0.5 text-xs font-semibold text-[#B77945]">
                        {booking.category}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGE[booking.status]}`}
                      >
                        {booking.status.replace("_", " ")}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          booking.paymentStatus === "PAID"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-[#EEEAE5] text-[#6F655B]"
                        }`}
                      >
                        {booking.paymentStatus === "PAID" ? "Paid" : "Unpaid"}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#6F655B]">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="h-3.5 w-3.5 text-[#B77945]" />
                        {new Date(booking.eventDate).toLocaleDateString(
                          "en-GB",
                          {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          },
                        )}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-[#B77945]" />
                        {booking.eventLocation}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 text-[#B77945]" />
                        {booking.guestCount} guests × ৳
                        {booking.pricePerPerson.toLocaleString("en-US")}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col items-start gap-3 border-t border-[#EFE8DB] pt-3 lg:items-end lg:border-t-0 lg:pt-0">
                    <div className="lg:text-right">
                      <p className="text-[11px] uppercase tracking-wider text-[#81776D]">
                        Fixed Total
                      </p>
                      <p className="font-serif text-xl font-bold text-[#8F5A2C]">
                        ৳{booking.totalAmount.toLocaleString("en-US")}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setDetailsBooking(booking)}
                        className="border-[#D5C3AC] text-[#302821] hover:bg-[#EFE8DB]"
                      >
                        <Eye className="h-4 w-4" />
                        View Booking Details
                      </Button>

                      {booking.status === "PENDING" && (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            setCancelError(null);
                            setCancellingBooking(booking);
                          }}
                          className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                        >
                          Cancel Request
                        </Button>
                      )}

                      {canPay && (
                        <Button
                          type="button"
                          onClick={() =>
                            setNotice({
                              type: "success",
                              text: `Stripe Checkout for ৳${booking.totalAmount.toLocaleString("en-US")} will connect here next.`,
                            })
                          }
                          className="bg-emerald-600 text-white hover:bg-emerald-700"
                        >
                          <CreditCard className="h-4 w-4" />
                          Pay Full Amount
                        </Button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Progress Steps */}
                {currentStepIndex >= 0 && (
                  <div className="grid grid-cols-5 gap-2 border-t border-[#EFE8DB] pt-4">
                    {PROGRESS_STEPS.map((step, idx) => {
                      const reached = idx <= currentStepIndex;
                      return (
                        <div key={step.status} className="space-y-1.5">
                          <div
                            className={`h-1.5 rounded-full ${
                              reached ? "bg-[#B77945]" : "bg-[#E9DFD1]"
                            }`}
                          />
                          <p
                            className={`text-[11px] font-medium ${
                              reached ? "text-[#302821]" : "text-[#9A8E81]"
                            }`}
                          >
                            {step.label}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <BookingDetailsModal
        booking={detailsBooking}
        onClose={() => setDetailsBooking(null)}
      />

      <CancelBookingDialog
        booking={cancellingBooking}
        isCancelling={isCancelling}
        errorMessage={cancelError}
        onCancel={() => setCancellingBooking(null)}
        onConfirm={handleConfirmCancel}
      />
    </div>
  );
}
