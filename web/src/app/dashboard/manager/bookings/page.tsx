"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Loader2,
  MapPin,
  Users,
  X,
  XCircle,
  Eye,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { getAuthHeaders, useSession } from "@/lib/auth-client";
import Link from "next/link";
import {
  API_BASE,
  REQUEST_TABS,
  type BookingItem,
} from "@/components/dashboard/manager/bookings/booking.constants";
import PackageStats, {
  type StatCardItem,
} from "@/components/dashboard/PackageStats";
import BookingDetailsModal from "@/components/dashboard/manager/bookings/BookingDetailsModal";

export default function ManagerBookingsPage() {
  const { data: session, isPending: isSessionPending } = useSession();
  const managerId = session?.user?.id ?? "";

  const [allBookings, setAllBookings] = useState<BookingItem[]>([]);
  const [activeTab, setActiveTab] = useState<"PENDING" | "REJECTED" | "ALL">(
    "PENDING",
  );
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [detailsBooking, setDetailsBooking] = useState<BookingItem | null>(
    null,
  );

  const reloadBookings = useCallback(async () => {
    if (!managerId) return;
    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch(
        `${API_BASE}/bookings/manager/${managerId}?status=ALL`,
        { headers: { ...authHeaders }, cache: "no-store" },
      );

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.message || "Failed to load booking requests.");
      }
      setAllBookings(Array.isArray(json?.data) ? json.data : []);
    } catch (err) {
      setNotice({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Failed to load booking requests.",
      });
    } finally {
      setIsLoading(false);
    }
  }, [managerId]);

  useEffect(() => {
    if (isSessionPending || !managerId) return;

    let active = true;

    const loadInitial = async () => {
      try {
        const authHeaders = await getAuthHeaders();
        const res = await fetch(
          `${API_BASE}/bookings/manager/${managerId}?status=ALL`,
          { headers: { ...authHeaders }, cache: "no-store" },
        );

        const json = await res.json();
        if (!res.ok) {
          throw new Error(json?.message || "Failed to load booking requests.");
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
                : "Failed to load booking requests.",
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
  }, [managerId, isSessionPending]);

  const bookings = useMemo(() => {
    if (activeTab === "ALL") return allBookings;
    return allBookings.filter((b) => b.status === activeTab);
  }, [allBookings, activeTab]);

  const bookingStats: StatCardItem[] = useMemo(
    () => [
      {
        title: "Total Requests",
        value: allBookings.length,
        description: "All incoming booking requests",
        icon: ClipboardList,
        iconBg: "bg-[#F5EBDD]",
        iconColor: "text-[#A66B37]",
      },
      {
        title: "Pending",
        value: allBookings.filter((b) => b.status === "PENDING").length,
        description: "Waiting for your review",
        icon: Clock,
        iconBg: "bg-[#FDF0DD]",
        iconColor: "text-[#B77945]",
      },
      {
        title: "Confirmed",
        value: allBookings.filter((b) =>
          ["CONFIRMED", "PREPARATION", "IN_PROGRESS", "COMPLETED"].includes(
            b.status,
          ),
        ).length,
        description: "Accepted and active events",
        icon: CheckCircle2,
        iconBg: "bg-[#E8F0E5]",
        iconColor: "text-[#557A48]",
      },
      {
        title: "Rejected",
        value: allBookings.filter((b) => b.status === "REJECTED").length,
        description: "Declined booking requests",
        icon: XCircle,
        iconBg: "bg-[#EEEAE5]",
        iconColor: "text-[#81776D]",
      },
    ],
    [allBookings],
  );

  const handleDecision = async (
    bookingId: string,
    status: "CONFIRMED" | "REJECTED",
  ) => {
    setUpdatingId(bookingId);
    setNotice(null);

    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch(`${API_BASE}/bookings/${bookingId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders,
        },
        body: JSON.stringify({ status }),
      });

      const json = await res.json();

      if (!res.ok) {
        setNotice({
          type: "error",
          text: json?.message || "Could not update booking request.",
        });
        return;
      }

      setNotice({
        type: "success",
        text:
          status === "CONFIRMED"
            ? "Booking request accepted and moved to Confirmed Events."
            : "Booking request rejected.",
      });
      await reloadBookings();
    } catch {
      setNotice({
        type: "error",
        text: "Network error while updating booking request.",
      });
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="w-full space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-[#302821] sm:text-3xl">
          Booking Requests
        </h1>
        <p className="mt-1 text-sm text-[#6F655B]">
          Review incoming customer requests at fixed package pricing and accept
          or reject them.
        </p>
      </div>

      <PackageStats items={bookingStats} ariaLabel="Booking statistics" />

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
        {REQUEST_TABS.map((tab) => (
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
              className="h-36 animate-pulse rounded-2xl border border-[#E9DFD1] bg-[#EFE8DB]/60"
            />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] px-6 py-16 text-center">
          <ClipboardList className="mx-auto h-9 w-9 text-[#B77945]" />
          <p className="mt-3 font-serif text-lg font-semibold text-[#302821]">
            No booking requests in this view
          </p>
          <p className="mt-1 text-sm text-[#6F655B]">
            New customer booking requests will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const busy = updatingId === booking._id;
            return (
              <article
                key={booking._id}
                className="flex flex-col gap-4 rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] p-5 lg:flex-row lg:items-center lg:justify-between"
              >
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
                    <span className="rounded-full bg-[#EFE8DB] px-2.5 py-0.5 text-xs font-semibold text-[#302821]">
                      {booking.status}
                    </span>
                  </div>

                  <p className="text-sm text-[#302821]">
                    <span className="font-semibold">
                      {booking.customerName}
                    </span>{" "}
                    <span className="text-[#6F655B]">
                      ({booking.customerPhone} · {booking.customerEmail})
                    </span>
                  </p>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#6F655B]">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="h-3.5 w-3.5 text-[#B77945]" />
                      {new Date(booking.eventDate).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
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

                  {booking.specialNotes && (
                    <p className="text-xs text-[#6F655B]">
                      Note: {booking.specialNotes}
                    </p>
                  )}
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
                      <>
                        <Button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            void handleDecision(booking._id, "CONFIRMED")
                          }
                          className="bg-emerald-600 text-white hover:bg-emerald-700"
                        >
                          {busy ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Check className="h-4 w-4" />
                          )}
                          Accept
                        </Button>

                        <Button
                          type="button"
                          variant="outline"
                          disabled={busy}
                          onClick={() =>
                            void handleDecision(booking._id, "REJECTED")
                          }
                          className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                        >
                          <X className="h-4 w-4" />
                          Reject
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
      <BookingDetailsModal
        booking={detailsBooking}
        onClose={() => setDetailsBooking(null)}
      />
    </div>
  );
}
