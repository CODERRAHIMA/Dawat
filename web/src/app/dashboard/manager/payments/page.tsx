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

import { getAuthHeaders, useSession } from "@/lib/auth-client";
import PackageStats, {
  type StatCardItem,
} from "@/components/dashboard/PackageStats";
import AwaitingPaymentsSection from "@/components/dashboard/transactions/AwaitingPaymentsSection";
import TransactionsTable from "@/components/dashboard/transactions/TransactionsTable";
import TransactionDetailsDialog, {
  type TransactionRecord,
} from "@/components/dashboard/transactions/TransactionDetailsDialog";
import {
  API_BASE,
  type BookingItem,
} from "@/components/dashboard/manager/bookings/booking.constants";

export default function ManagerPaymentsPage() {
  const { data: session, isPending: isSessionPending } = useSession();
  const managerId = session?.user?.id ?? "";

  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [awaitingBookings, setAwaitingBookings] = useState<BookingItem[]>([]);
  const [summary, setSummary] = useState({
    totalReceived: 0,
    pendingAmount: 0,
    successfulCount: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [selectedTxn, setSelectedTxn] = useState<TransactionRecord | null>(
    null,
  );

  useEffect(() => {
    if (isSessionPending || !managerId) return;
    let active = true;

    const loadPayments = async () => {
      try {
        const authHeaders = await getAuthHeaders();
        const res = await fetch(
          `${API_BASE}/transactions/manager/${managerId}`,
          {
            headers: { ...authHeaders },
            cache: "no-store",
          },
        );

        const json = await res.json();
        if (!res.ok) {
          throw new Error(json?.message || "Failed to load payment records.");
        }
        if (active) {
          const payload = json?.data ?? {};
          setTransactions(
            Array.isArray(payload.transactions) ? payload.transactions : [],
          );
          setAwaitingBookings(
            Array.isArray(payload.awaitingBookings)
              ? payload.awaitingBookings
              : [],
          );
          setSummary({
            totalReceived: Number(payload.summary?.totalReceived ?? 0),
            pendingAmount: Number(payload.summary?.pendingAmount ?? 0),
            successfulCount: Number(payload.summary?.successfulCount ?? 0),
          });
        }
      } catch (err) {
        if (active) {
          setErrorText(
            err instanceof Error
              ? err.message
              : "Failed to load payment records.",
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void loadPayments();
    return () => {
      active = false;
    };
  }, [managerId, isSessionPending]);

  const stats: StatCardItem[] = useMemo(
    () => [
      {
        title: "Total Received",
        value: `৳${summary.totalReceived.toLocaleString("en-US")}`,
        description: "Verified completed event payments",
        icon: Wallet,
        iconBg: "bg-[#E8F0E5]",
        iconColor: "text-[#557A48]",
      },
      {
        title: "Pending Payments",
        value: `৳${summary.pendingAmount.toLocaleString("en-US")}`,
        description: "Completed events awaiting payment",
        icon: Clock,
        iconBg: "bg-[#FDF0DD]",
        iconColor: "text-[#B77945]",
      },
      {
        title: "Awaiting Events",
        value: awaitingBookings.length,
        description: "Completed bookings still unpaid",
        icon: CalendarDays,
        iconBg: "bg-[#F5EBDD]",
        iconColor: "text-[#A66B37]",
      },
      {
        title: "Successful Txns",
        value: summary.successfulCount,
        description: "Paid Stripe transactions",
        icon: CheckCircle2,
        iconBg: "bg-[#EEEAE5]",
        iconColor: "text-[#81776D]",
      },
    ],
    [summary, awaitingBookings.length],
  );

  const loading = isSessionPending || isLoading;

  return (
    <div className="w-full space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-[#302821] sm:text-3xl">
          Payments & Revenue
        </h1>
        <p className="mt-1 text-sm text-[#6F655B]">
          Track received catering revenue, completed bookings awaiting customer
          payment, and transaction history.
        </p>
      </div>

      <PackageStats items={stats} ariaLabel="Manager payment statistics" />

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
          className="mt-0 focus-visible:outline-none"
        >
          <TransactionsTable
            transactions={transactions}
            isLoading={loading}
            onSelectTransaction={setSelectedTxn}
          />
        </TabsContent>

        <TabsContent
          value="awaiting"
          className="mt-0 focus-visible:outline-none"
        >
          <AwaitingPaymentsSection
            bookings={awaitingBookings}
            isLoading={loading}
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
