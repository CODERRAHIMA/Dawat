"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  ReceiptText,
  XCircle,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getAuthHeaders, useSession } from "@/lib/auth-client";
import PackageStats, {
  type StatCardItem,
} from "@/components/dashboard/PackageStats";
import CancelBookingDialog from "@/components/dashboard/customer/bookings/CancelBookingDialog";
import CustomerBookingCard from "@/components/dashboard/customer/bookings/CustomerBookingCard";
import CustomerPaymentHistory from "@/components/dashboard/customer/bookings/CustomerPaymentHistory";
import {
  CUSTOMER_TABS,
  type CustomerBookingTab,
  type CustomerTransaction,
} from "@/components/dashboard/customer/bookings/customer-booking.constants";
import {
  API_BASE,
  type BookingItem,
} from "@/components/dashboard/manager/bookings/booking.constants";
import CustomerNotificationsBell from "@/components/dashboard/customer/bookings/CustomerNotificationsBell";

export default function CustomerBookingsPage() {
  const { data: session, isPending: isSessionPending } = useSession();
  const customerId = session?.user?.id ?? "";

  const [allBookings, setAllBookings] = useState<BookingItem[]>([]);
  const [transactions, setTransactions] = useState<CustomerTransaction[]>([]);
  const [activeTab, setActiveTab] = useState<CustomerBookingTab>("ALL");
  const [isLoading, setIsLoading] = useState(true);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [cancellingBooking, setCancellingBooking] =
    useState<BookingItem | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  const reloadData = useCallback(async () => {
    if (!customerId) return;
    try {
      const authHeaders = await getAuthHeaders();
      const [bookingsRes, txnRes] = await Promise.all([
        fetch(`${API_BASE}/bookings/customer/${customerId}`, {
          headers: { ...authHeaders },
          cache: "no-store",
        }),
        fetch(`${API_BASE}/transactions/customer/${customerId}`, {
          headers: { ...authHeaders },
          cache: "no-store",
        }),
      ]);

      const bookingsJson = await bookingsRes.json();
      if (!bookingsRes.ok) {
        throw new Error(
          bookingsJson?.message || "Failed to load your bookings.",
        );
      }
      setAllBookings(
        Array.isArray(bookingsJson?.data) ? bookingsJson.data : [],
      );
      if (txnRes.ok) {
        const txnJson = await txnRes.json();
        setTransactions(Array.isArray(txnJson?.data) ? txnJson.data : []);
      }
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

    const init = async () => {
      const params = new URLSearchParams(window.location.search);
      const paymentFlag = params.get("payment");
      const sessionId = params.get("session_id");

      if (paymentFlag === "success" && sessionId) {
        try {
          const authHeaders = await getAuthHeaders();
          const res = await fetch(`${API_BASE}/transactions/verify`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...authHeaders,
            },
            body: JSON.stringify({ sessionId }),
          });
          const json = await res.json();
          if (active) {
            setNotice(
              res.ok
                ? {
                    type: "success",
                    text: `Payment verified (${json?.data?.transactionId ?? "PAID"}). Thank you!`,
                  }
                : {
                    type: "error",
                    text: json?.message || "Could not verify payment status.",
                  },
            );
          }
        } catch {
          if (active) {
            setNotice({
              type: "error",
              text: "Network error while verifying Stripe payment.",
            });
          }
        }
        window.history.replaceState({}, "", window.location.pathname);
      } else if (paymentFlag === "cancelled") {
        if (active) {
          setNotice({
            type: "error",
            text: "Payment checkout was cancelled. You can pay anytime from your completed booking.",
          });
        }
        window.history.replaceState({}, "", window.location.pathname);
      }

      if (active) await reloadData();
    };

    void init();
    return () => {
      active = false;
    };
  }, [customerId, isSessionPending, reloadData]);

  const bookings = useMemo(
    () =>
      allBookings.filter((b) => {
        if (activeTab === "PENDING") return b.status === "PENDING";
        if (activeTab === "ACTIVE") {
          return ["CONFIRMED", "PREPARATION", "IN_PROGRESS"].includes(b.status);
        }
        if (activeTab === "COMPLETED") return b.status === "COMPLETED";
        if (activeTab === "CLOSED") {
          return ["CANCELLED", "REJECTED"].includes(b.status);
        }
        return true;
      }),
    [allBookings, activeTab],
  );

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

  const handlePayFullAmount = async (booking: BookingItem) => {
    if (!customerId) return;
    setPayingId(booking._id);
    setNotice(null);
    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch(`${API_BASE}/transactions/checkout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders,
        },
        body: JSON.stringify({ bookingId: booking._id, customerId }),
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
        text: "Network error while starting Stripe Checkout.",
      });
    } finally {
      setPayingId(null);
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancellingBooking || !customerId) return;
    setIsCancelling(true);
    setCancelError(null);
    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch(
        `${API_BASE}/bookings/${cancellingBooking._id}/cancel`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            ...authHeaders,
          },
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
      await reloadData();
    } catch {
      setCancelError("Network error while cancelling booking.");
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#302821] sm:text-3xl">
            My Bookings
          </h1>
          <p className="mt-1 text-sm text-[#6F655B]">
            Track your catering event progress, cancel pending requests, and pay
            the full balance once your event is completed.
          </p>
        </div>

        {customerId && (
          <CustomerNotificationsBell
            key={customerId}
            customerId={customerId}
            bookings={allBookings}
            transactions={transactions}
          />
        )}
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

      <Tabs defaultValue="bookings" className="w-full space-y-5">
        <TabsList className="grid h-auto w-full grid-cols-2 gap-1.5 rounded-2xl border border-[#D9C9B5] bg-[#F5EBDD] p-1.5 shadow-sm group-data-[orientation=horizontal]/tabs:h-auto sm:w-[28rem]">
          <TabsTrigger
            value="bookings"
            className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-[#6F655B] transition-colors data-[state=active]:bg-[#B77945] data-[state=active]:text-white data-[state=active]:shadow-sm data-active:bg-[#B77945] data-active:text-white data-active:hover:text-white data-active:shadow-sm"
          >
            <ClipboardList className="h-4 w-4 shrink-0" />
            <span>Bookings ({allBookings.length})</span>
          </TabsTrigger>

          <TabsTrigger
            value="payments"
            className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-[#6F655B] transition-colors data-[state=active]:bg-[#B77945] data-[state=active]:text-white data-[state=active]:shadow-sm data-active:bg-[#B77945] data-active:text-white data-active:hover:text-white data-active:shadow-sm"
          >
            <ReceiptText className="h-4 w-4 shrink-0" />
            <span>Payments ({transactions.length})</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent
          value="bookings"
          className="mt-0 space-y-4 focus-visible:outline-none"
        >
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
              <Link
                href="/dashboard/customer/packages"
                className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-[#B77945] px-5 text-sm font-semibold text-white transition hover:bg-[#98663A]"
              >
                Explore Packages
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((booking) => (
                <CustomerBookingCard
                  key={booking._id}
                  booking={booking}
                  isPaying={payingId === booking._id}
                  onCancelClick={(target) => {
                    setCancelError(null);
                    setCancellingBooking(target);
                  }}
                  onPayClick={(target) => void handlePayFullAmount(target)}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent
          value="payments"
          className="mt-0 focus-visible:outline-none"
        >
          {customerId ? (
            <CustomerPaymentHistory transactions={transactions} />
          ) : (
            <div className="rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] p-8 text-center text-sm text-[#6F655B]">
              Please sign in as a customer to view your payment history.
            </div>
          )}
        </TabsContent>
      </Tabs>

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
