"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  CreditCard,
  ExternalLink,
  Loader2,
  MapPin,
  Users,
  Utensils,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { getAuthHeaders, useSession } from "@/lib/auth-client";
import CancelBookingDialog from "@/components/dashboard/customer/bookings/CancelBookingDialog";
import {
  API_BASE,
  type BookingItem,
  type BookingStatus,
} from "@/components/dashboard/manager/bookings/booking.constants";
import BookingReviewCard from "@/components/dashboard/customer/bookings/BookingReviewCard";

interface IncludedMenuItem {
  _id?: string;
  name: string;
  description?: string;
  category?: string;
}

const PROGRESS_STEPS: { status: BookingStatus; label: string }[] = [
  { status: "PENDING", label: "Pending" },
  { status: "CONFIRMED", label: "Confirmed" },
  { status: "PREPARATION", label: "Preparation" },
  { status: "IN_PROGRESS", label: "In Progress" },
  { status: "COMPLETED", label: "Completed" },
];

export default function CustomerBookingDetailsPage() {
  const params = useParams<{ id: string }>();
  const bookingId = params?.id ?? "";
  const { data: session, isPending: isSessionPending } = useSession();
  const customerId = session?.user?.id ?? "";

  const [booking, setBooking] = useState<BookingItem | null>(null);
  const [menuItems, setMenuItems] = useState<IncludedMenuItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPaying, setIsPaying] = useState(false);
  const [showCancel, setShowCancel] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (isSessionPending || !customerId) return;

    let cancelled = false;

    const loadBooking = async () => {
      try {
        const authHeaders = await getAuthHeaders();
        const res = await fetch(`${API_BASE}/bookings/customer/${customerId}`, {
          headers: { ...authHeaders },
          cache: "no-store",
        });
        const json = await res.json();
        const list: BookingItem[] = Array.isArray(json?.data) ? json.data : [];
        const found = list.find((item) => item._id === bookingId) ?? null;

        if (found?.packageId) {
          const pkgRes = await fetch(
            `${API_BASE}/packages/${found.packageId}`,
            {
              cache: "no-store",
            },
          );
          const pkgJson = await pkgRes.json();

          if (!cancelled) {
            setMenuItems(
              Array.isArray(pkgJson?.data?.menuItems)
                ? pkgJson.data.menuItems
                : [],
            );
          }
        }

        if (!cancelled) setBooking(found);
      } catch {
        if (!cancelled) {
          setNotice({
            type: "error",
            text: "Failed to load booking details.",
          });
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    void loadBooking();

    return () => {
      cancelled = true;
    };
  }, [isSessionPending, customerId, bookingId]);

  const handlePay = async () => {
    if (!booking || !customerId) return;
    setIsPaying(true);
    setNotice(null);

    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch(`${API_BASE}/transactions/checkout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders,
        },
        body: JSON.stringify({
          bookingId: booking._id,
          customerId,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json?.data?.checkoutUrl) {
        setNotice({
          type: "error",
          text: json?.message || "Could not start Stripe Checkout.",
        });
        return;
      }
      window.location.href = json.data.checkoutUrl;
    } catch {
      setNotice({
        type: "error",
        text: "Network error while starting payment.",
      });
    } finally {
      setIsPaying(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (!booking || !customerId) return;
    setIsCancelling(true);
    setCancelError(null);

    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch(`${API_BASE}/bookings/${booking._id}/cancel`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders,
        },
        body: JSON.stringify({ customerId }),
      });
      const json = await res.json();
      if (!res.ok) {
        setCancelError(json?.message || "Could not cancel booking.");
        return;
      }
      setShowCancel(false);
      setNotice({
        type: "success",
        text: "Booking request cancelled.",
      });
      setBooking((current) =>
        current ? { ...current, status: "CANCELLED" } : current,
      );
    } catch {
      setCancelError("Network error while cancelling booking.");
    } finally {
      setIsCancelling(false);
    }
  };

  if (isSessionPending || isLoading) {
    return (
      <div className="h-72 animate-pulse rounded-2xl border border-[#E9DFD1] bg-[#EFE8DB]/60" />
    );
  }

  if (!booking) {
    return (
      <div className="rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] p-10 text-center">
        <p className="font-serif text-xl font-bold text-[#302821]">
          Booking not found
        </p>
        <Button className="mt-4 bg-[#B77945] text-white hover:bg-[#98663A]">
          <Link href="/dashboard/customer/bookings">Back to My Bookings</Link>
        </Button>
      </div>
    );
  }

  const currentStepIndex = PROGRESS_STEPS.findIndex(
    (s) => s.status === booking.status,
  );
  const canPay =
    booking.status === "COMPLETED" && booking.paymentStatus === "UNPAID";

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/dashboard/customer/bookings"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#81776D] hover:text-[#B77945]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to My Bookings
          </Link>
          <h1 className="mt-2 font-serif text-2xl font-bold text-[#302821] sm:text-3xl">
            {booking.packageName}
          </h1>
          <p className="mt-1 text-xs text-[#6F655B]">
            Booking ID: {booking._id} · Status:{" "}
            <span className="font-semibold text-[#302821]">
              {booking.status.replace("_", " ")}
            </span>{" "}
            · Payment:{" "}
            <span className="font-semibold text-[#302821]">
              {booking.paymentStatus}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {booking.status === "PENDING" && (
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowCancel(true)}
              className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
            >
              Cancel Request
            </Button>
          )}
          {canPay && (
            <Button
              type="button"
              disabled={isPaying}
              onClick={() => void handlePay()}
              className="bg-emerald-600 text-white hover:bg-emerald-700"
            >
              {isPaying ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CreditCard className="h-4 w-4" />
              )}
              Pay Full Amount (৳{booking.totalAmount.toLocaleString("en-US")})
            </Button>
          )}
        </div>
      </div>

      {notice && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${
            notice.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {notice.text}
        </div>
      )}

      {currentStepIndex >= 0 && (
        <div className="grid grid-cols-5 gap-2 rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] p-5">
          {PROGRESS_STEPS.map((step, idx) => {
            const reached = idx <= currentStepIndex;
            return (
              <div key={step.status} className="space-y-1.5">
                <div
                  className={`h-2 rounded-full ${
                    reached ? "bg-[#B77945]" : "bg-[#E9DFD1]"
                  }`}
                />
                <p
                  className={`text-xs font-medium ${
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

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3 rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] p-5 text-sm">
          <h2 className="font-serif text-lg font-bold text-[#302821]">
            Event & Pricing Details
          </h2>
          <div className="space-y-2 text-xs text-[#6F655B]">
            <p className="inline-flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-[#B77945]" />
              {new Date(booking.eventDate).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </p>
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-[#B77945]" />
              {booking.eventLocation}
            </p>
            <p className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[#B77945]" />
              {booking.guestCount} guests × ৳
              {booking.pricePerPerson.toLocaleString("en-US")} per person
            </p>
          </div>
          <div className="flex items-center justify-between border-t border-[#EFE8DB] pt-3">
            <span className="text-xs text-[#6F655B]">Fixed Total Amount</span>
            <span className="font-serif text-xl font-bold text-[#8F5A2C]">
              ৳{booking.totalAmount.toLocaleString("en-US")}
            </span>
          </div>
          {booking.specialNotes && (
            <p className="rounded-xl bg-[#F5EBDD]/50 px-3.5 py-2.5 text-xs text-[#6F655B]">
              <span className="font-semibold text-[#302821]">
                Special Notes:{" "}
              </span>
              {booking.specialNotes}
            </p>
          )}
        </div>

        <div className="space-y-3 rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] p-5 text-sm">
          <div className="flex items-center justify-between gap-2">
            <h2 className="inline-flex items-center gap-2 font-serif text-lg font-bold text-[#302821]">
              <Utensils className="h-4 w-4 text-[#B77945]" />
              Included Menu Items
            </h2>
            <Link
              href={`/packages/${booking.packageId}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#B77945] hover:underline"
            >
              Package Page
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>

          {menuItems.length === 0 ? (
            <p className="text-xs text-[#6F655B]">
              No menu items listed for this package.
            </p>
          ) : (
            <ul className="divide-y divide-[#EFE8DB]">
              {menuItems.map((item, idx) => (
                <li
                  key={item._id ?? `${item.name}-${idx}`}
                  className="py-2.5 first:pt-0 last:pb-0"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#302821]">
                      {item.name}
                    </p>
                    {item.category && (
                      <span className="rounded-full bg-[#F5EBDD] px-2 py-0.5 text-[10px] font-medium text-[#8F5A2C]">
                        {item.category}
                      </span>
                    )}
                  </div>
                  {item.description && (
                    <p className="mt-0.5 text-xs text-[#6F655B]">
                      {item.description}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {booking.status === "COMPLETED" && (
        <BookingReviewCard bookingId={booking._id} />
      )}

      <CancelBookingDialog
        booking={showCancel ? booking : null}
        isCancelling={isCancelling}
        errorMessage={cancelError}
        onCancel={() => setShowCancel(false)}
        onConfirm={handleConfirmCancel}
      />
    </div>
  );
}
