"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  ReceiptText,
  Wallet,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import PackageStats, {
  type StatCardItem,
} from "@/components/dashboard/PackageStats";
import AwaitingPaymentsSection from "@/components/dashboard/transactions/AwaitingPaymentsSection";
import TransactionsTable from "@/components/dashboard/transactions/TransactionsTable";
import TransactionDetailsDialog, {
  type TransactionRecord,
  type TransactionStatus,
} from "@/components/dashboard/transactions/TransactionDetailsDialog";
import {
  API_BASE,
  type BookingItem,
} from "@/components/dashboard/manager/bookings/booking.constants";
import { getAuthHeaders } from "@/lib/auth-client";

type StatusFilter = "ALL" | TransactionStatus;

type RawAdminTransaction = Omit<TransactionRecord, "businessName"> & {
  businessId?: { _id?: string; businessName?: string; email?: string } | string;
};

type RawAwaitingBooking = Omit<BookingItem, "businessId"> & {
  businessId?: { _id?: string; businessName?: string; email?: string } | string;
};

const STATUS_TABS: { label: string; value: StatusFilter }[] = [
  { label: "All", value: "ALL" },
  { label: "Pending", value: "PENDING" },
  { label: "Paid", value: "PAID" },
  { label: "Failed", value: "FAILED" },
  { label: "Refunded", value: "REFUNDED" },
];

export default function AdminTransactionsPage() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [awaitingBookings, setAwaitingBookings] = useState<BookingItem[]>([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [selectedTxn, setSelectedTxn] = useState<TransactionRecord | null>(
    null,
  );

  useEffect(() => {
    let active = true;

    const loadTransactions = async () => {
      setIsLoading(true);
      setErrorText(null);

      try {
        const authHeaders = await getAuthHeaders();
        const res = await fetch(
          `${API_BASE}/transactions/admin/all?status=${statusFilter}`,
          {
            headers: { ...authHeaders },
            cache: "no-store",
          },
        );

        const json = await res.json();

        if (!res.ok) {
          throw new Error(
            json?.message || "Failed to load platform transactions.",
          );
        }

        if (!active) return;

        const payload = json?.data ?? {};
        const rawTxns: RawAdminTransaction[] = Array.isArray(
          payload.transactions,
        )
          ? payload.transactions
          : [];
        const rawAwaiting: RawAwaitingBooking[] = Array.isArray(
          payload.awaitingBookings,
        )
          ? payload.awaitingBookings
          : [];

        setTransactions(
          rawTxns.map((txn) => ({
            ...txn,
            businessName:
              typeof txn.businessId === "object" && txn.businessId !== null
                ? txn.businessId.businessName
                : undefined,
          })),
        );

        setAwaitingBookings(
          rawAwaiting.map((booking) => ({
            ...booking,
            businessId:
              typeof booking.businessId === "object" &&
              booking.businessId !== null
                ? (booking.businessId._id ?? "")
                : (booking.businessId ?? ""),
          })),
        );

        setTotalRevenue(Number(payload.totalPlatformRevenue ?? 0));
      } catch (err) {
        if (active) {
          setErrorText(
            err instanceof Error
              ? err.message
              : "Failed to load platform transactions.",
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void loadTransactions();

    return () => {
      active = false;
    };
  }, [statusFilter]);

  const stats: StatCardItem[] = useMemo(() => {
    const unpaidTotal = awaitingBookings.reduce(
      (sum, booking) => sum + Number(booking.totalAmount || 0),
      0,
    );

    return [
      {
        title: "Platform Revenue",
        value: `৳${totalRevenue.toLocaleString("en-US")}`,
        description: "Verified completed event payments",
        icon: Wallet,
        iconBg: "bg-[#E8F0E5]",
        iconColor: "text-[#557A48]",
      },
      {
        title: "Awaiting Amount",
        value: `৳${unpaidTotal.toLocaleString("en-US")}`,
        description: "Completed bookings still unpaid",
        icon: Clock,
        iconBg: "bg-[#FDF0DD]",
        iconColor: "text-[#B77945]",
      },
      {
        title: "Unpaid Completed",
        value: awaitingBookings.length,
        description: "Events pending customer settlement",
        icon: CalendarDays,
        iconBg: "bg-[#F5EBDD]",
        iconColor: "text-[#A66B37]",
      },
      {
        title: "Matching Txns",
        value: transactions.length,
        description:
          statusFilter === "ALL"
            ? "Across all transaction statuses"
            : `Filtered by ${statusFilter}`,
        icon: CheckCircle2,
        iconBg: "bg-[#EEEAE5]",
        iconColor: "text-[#81776D]",
      },
    ];
  }, [totalRevenue, awaitingBookings, transactions.length, statusFilter]);

  return (
    <div className="w-full space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-[#302821] sm:text-3xl">
          Manage Transactions
        </h1>
        <p className="mt-1 text-sm text-[#6F655B]">
          Review platform-wide Stripe transactions, filter by payment status,
          and monitor completed bookings awaiting payment.
        </p>
      </div>

      <PackageStats items={stats} ariaLabel="Platform transaction statistics" />

      {errorText && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorText}
        </div>
      )}

      <Tabs defaultValue="transactions" className="w-full space-y-5">
        <TabsList className="grid h-auto w-full grid-cols-2 gap-1.5 rounded-2xl border border-[#D9C9B5] bg-[#F5EBDD] p-1.5 shadow-sm group-data-[orientation=horizontal]/tabs:h-auto sm:w-[28rem]">
          <TabsTrigger
            value="transactions"
            className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-[#6F655B] transition-colors data-[state=active]:bg-[#B77945] data-[state=active]:text-white data-[state=active]:shadow-sm data-active:bg-[#B77945] data-active:text-white data-active:hover:text-white data-active:shadow-sm"
          >
            <ReceiptText className="h-4 w-4 shrink-0" />
            <span>Transactions ({transactions.length})</span>
          </TabsTrigger>

          <TabsTrigger
            value="awaiting"
            className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-[#6F655B] transition-colors data-[state=active]:bg-[#B77945] data-[state=active]:text-white data-[state=active]:shadow-sm data-active:bg-[#B77945] data-active:text-white data-active:hover:text-white data-active:shadow-sm"
          >
            <Clock className="h-4 w-4 shrink-0" />
            <span>Awaiting ({awaitingBookings.length})</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent
          value="transactions"
          className="mt-0 space-y-4 focus-visible:outline-none"
        >
          <div className="flex flex-wrap items-center gap-2">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setStatusFilter(tab.value)}
                className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                  statusFilter === tab.value
                    ? "border-[#302821] bg-[#302821] text-white"
                    : "border-[#E9DFD1] bg-[#FFFCF7] text-[#6F655B] hover:bg-[#EFE8DB]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <TransactionsTable
            transactions={transactions}
            isLoading={isLoading}
            showBusinessColumn
            onSelectTransaction={setSelectedTxn}
          />
        </TabsContent>

        <TabsContent
          value="awaiting"
          className="mt-0 focus-visible:outline-none"
        >
          <AwaitingPaymentsSection
            bookings={awaitingBookings}
            isLoading={isLoading}
            subtitle="Completed platform bookings that have not been paid yet."
          />
        </TabsContent>
      </Tabs>

      <TransactionDetailsDialog
        transaction={selectedTxn}
        onClose={() => setSelectedTxn(null)}
      />
    </div>
  );
}
