"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  Eye,
  Flag,
  Search,
  ShieldAlert,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import PackageStats, {
  type StatCardItem,
} from "@/components/dashboard/PackageStats";
import BookingDetailsModal from "@/components/dashboard/manager/bookings/BookingDetailsModal";
import BookingModerationDialog, {
  type IssueStatus,
  type ModeratableBooking,
} from "@/components/dashboard/admin/bookings/BookingModerationDialog";
import {
  API_BASE,
  type BookingItem,
  type BookingStatus,
} from "@/components/dashboard/manager/bookings/booking.constants";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getAuthHeaders } from "@/lib/auth-client";

type AdminBookingRow = Omit<BookingItem, "businessId"> & {
  businessId?:
    | string
    | {
        _id?: string;
        businessName?: string;
        email?: string;
        address?: string;
      }
    | null;
  reportedIssue?: string;
  issueStatus?: IssueStatus;
  isFlagged?: boolean;
  adminNote?: string;
};

const STATUS_BADGE: Record<BookingStatus, string> = {
  PENDING: "bg-[#FDF0DD] text-[#B77945]",
  CONFIRMED: "bg-[#F5EBDD] text-[#8F5A2C]",
  PREPARATION: "bg-[#FDF0DD] text-[#B77945]",
  IN_PROGRESS: "bg-sky-100 text-sky-800",
  COMPLETED: "bg-[#E8F0E5] text-[#557A48]",
  REJECTED: "bg-red-100 text-red-700",
  CANCELLED: "bg-[#EEEAE5] text-[#6F655B]",
};

function getBusinessName(booking: AdminBookingRow) {
  if (typeof booking.businessId === "object" && booking.businessId !== null) {
    return booking.businessId.businessName || "Unknown business";
  }
  return "Unknown business";
}

function toDateKey(iso: string) {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toISOString().slice(0, 10);
}

type FilterOption = { label: string; value: string };

const PAYMENT_FILTER_OPTIONS: FilterOption[] = [
  { label: "All Payments", value: "ALL" },
  { label: "Paid", value: "PAID" },
  { label: "Unpaid", value: "UNPAID" },
];

const BOOKING_STATUS_OPTIONS: FilterOption[] = [
  { label: "All Statuses", value: "ALL" },
  { label: "Pending", value: "PENDING" },
  { label: "Confirmed", value: "CONFIRMED" },
  { label: "Preparation", value: "PREPARATION" },
  { label: "In Progress", value: "IN_PROGRESS" },
  { label: "Completed", value: "COMPLETED" },
  { label: "Rejected", value: "REJECTED" },
  { label: "Cancelled", value: "CANCELLED" },
  { label: "Open Issue / Flagged", value: "ISSUES_OR_FLAGGED" },
];

function BookingFilterSelect({
  ariaLabel,
  value,
  options,
  onChange,
}: {
  ariaLabel: string;
  value: string;
  options: readonly FilterOption[];
  onChange: (value: string) => void;
}) {
  const selectedLabel =
    options.find((option) => option.value === value)?.label ?? value;

  return (
    <Select
      value={value}
      onValueChange={(nextValue) => {
        if (nextValue !== null) onChange(nextValue);
      }}
    >
      <SelectTrigger
        aria-label={ariaLabel}
        className="h-10! w-full cursor-pointer justify-between rounded-xl border-[#E9DFD1] bg-white px-3 text-xs font-medium text-[#302821] shadow-none transition-colors hover:border-[#D5C3AC] focus-visible:border-[#B77945] focus-visible:ring-[#B77945]/20"
      >
        <SelectValue className="truncate font-medium text-[#302821]">
          {selectedLabel}
        </SelectValue>
      </SelectTrigger>

      <SelectContent
        side="bottom"
        align="start"
        sideOffset={6}
        alignItemWithTrigger={false}
        className="min-w-[var(--anchor-width)] rounded-xl border-[#E9DFD1] bg-[#FFFCF7] p-1.5 shadow-[0_12px_32px_rgba(48,40,33,0.12)]"
      >
        {options.map((option) => (
          <SelectItem
            key={option.value}
            value={option.value}
            className="cursor-pointer rounded-lg py-2 text-xs text-[#302821] focus:bg-[#F5EBDD] focus:text-[#302821] data-[highlighted]:bg-[#F5EBDD]! data-[highlighted]:text-[#302821]! data-[selected]:font-semibold data-[selected]:text-[#8F5A2C] data-[state=checked]:font-semibold data-[state=checked]:text-[#8F5A2C]"
          >
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<AdminBookingRow[]>([]);
  const [customerSearch, setCustomerSearch] = useState("");
  const [managerFilter, setManagerFilter] = useState("ALL");
  const [eventDateFilter, setEventDateFilter] = useState("");
  const [paymentFilter, setPaymentFilter] = useState<"ALL" | "PAID" | "UNPAID">(
    "ALL",
  );
  const [bookingStatusFilter, setBookingStatusFilter] = useState<
    "ALL" | BookingStatus | "ISSUES_OR_FLAGGED"
  >("ALL");

  const [isLoading, setIsLoading] = useState(true);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [detailsBooking, setDetailsBooking] = useState<BookingItem | null>(
    null,
  );
  const [moderatingBooking, setModeratingBooking] =
    useState<ModeratableBooking | null>(null);

  const reloadBookings = useCallback(async () => {
    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch(`${API_BASE}/bookings/admin/all`, {
        headers: { ...authHeaders },
        cache: "no-store",
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.message || "Failed to load platform bookings.");
      }
      setBookings(Array.isArray(json?.data) ? json.data : []);
    } catch (err) {
      setNotice({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Failed to load platform bookings.",
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const loadInitial = async () => {
      try {
        const authHeaders = await getAuthHeaders();
        const res = await fetch(`${API_BASE}/bookings/admin/all`, {
          headers: { ...authHeaders },
          cache: "no-store",
        });

        const json = await res.json();
        if (!res.ok) {
          throw new Error(json?.message || "Failed to load platform bookings.");
        }
        if (active) {
          setBookings(Array.isArray(json?.data) ? json.data : []);
        }
      } catch (err) {
        if (active) {
          setNotice({
            type: "error",
            text:
              err instanceof Error
                ? err.message
                : "Failed to load platform bookings.",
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
  }, []);

  const managerOptions = useMemo(() => {
    const names = new Set<string>();
    bookings.forEach((b) => names.add(getBusinessName(b)));
    return Array.from(names).sort((a, b) => a.localeCompare(b));
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    const q = customerSearch.trim().toLowerCase();

    return bookings.filter((booking) => {
      if (q && !booking.customerName.toLowerCase().includes(q)) {
        return false;
      }
      if (
        managerFilter !== "ALL" &&
        getBusinessName(booking) !== managerFilter
      ) {
        return false;
      }
      if (eventDateFilter && toDateKey(booking.eventDate) !== eventDateFilter) {
        return false;
      }
      if (paymentFilter !== "ALL" && booking.paymentStatus !== paymentFilter) {
        return false;
      }
      if (bookingStatusFilter === "ISSUES_OR_FLAGGED") {
        const hasIssue = booking.issueStatus === "OPEN";
        if (!hasIssue && !booking.isFlagged) return false;
      } else if (
        bookingStatusFilter !== "ALL" &&
        booking.status !== bookingStatusFilter
      ) {
        return false;
      }

      return true;
    });
  }, [
    bookings,
    customerSearch,
    managerFilter,
    eventDateFilter,
    paymentFilter,
    bookingStatusFilter,
  ]);

  const stats: StatCardItem[] = useMemo(() => {
    const paidVolume = bookings
      .filter((b) => b.paymentStatus === "PAID")
      .reduce((sum, b) => sum + b.totalAmount, 0);

    return [
      {
        title: "Total Bookings",
        value: bookings.length,
        description: "Across all catering businesses",
        icon: ClipboardList,
        iconBg: "bg-[#F5EBDD]",
        iconColor: "text-[#A66B37]",
      },
      {
        title: "Pending",
        value: bookings.filter((b) => b.status === "PENDING").length,
        description: "Awaiting manager review",
        icon: Clock,
        iconBg: "bg-[#FDF0DD]",
        iconColor: "text-[#B77945]",
      },
      {
        title: "Issues / Flagged",
        value: bookings.filter((b) => b.issueStatus === "OPEN" || b.isFlagged)
          .length,
        description: "Open reports or fraud flags",
        icon: CheckCircle2,
        iconBg: "bg-[#E8F0E5]",
        iconColor: "text-[#557A48]",
      },
      {
        title: "Paid Total",
        value: `৳${paidVolume.toLocaleString("en-US")}`,
        description: "Settled after event completion",
        icon: Wallet,
        iconBg: "bg-[#EEEAE5]",
        iconColor: "text-[#81776D]",
      },
    ];
  }, [bookings]);

  const openDetails = (booking: AdminBookingRow) => {
    const normalizedBusinessId =
      typeof booking.businessId === "object" && booking.businessId !== null
        ? (booking.businessId._id ?? "")
        : (booking.businessId ?? "");

    setDetailsBooking({
      ...booking,
      businessId: normalizedBusinessId,
    });
  };

  const resetFilters = () => {
    setCustomerSearch("");
    setManagerFilter("ALL");
    setEventDateFilter("");
    setPaymentFilter("ALL");
    setBookingStatusFilter("ALL");
  };

  return (
    <div className="w-full space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-[#302821] sm:text-3xl">
          All Platform Bookings
        </h1>
        <p className="mt-1 text-sm text-[#6F655B]">
          Search and filter platform bookings, inspect payment status, resolve
          reported issues, and flag fraudulent activity.
        </p>
      </div>

      <PackageStats items={stats} ariaLabel="Platform booking statistics" />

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

      {/* Search & Multi-Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] p-4 sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative sm:col-span-2">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6F655B]"
          />
          <Input
            type="text"
            value={customerSearch}
            onChange={(e) => setCustomerSearch(e.target.value)}
            placeholder="Search by customer name..."
            className="h-10 rounded-xl border-[#E9DFD1] bg-white pl-10 text-sm text-[#302821]"
          />
        </div>

        <BookingFilterSelect
          ariaLabel="Filter by manager"
          value={managerFilter}
          options={[
            { label: "All Managers", value: "ALL" },
            ...managerOptions.map((name) => ({ label: name, value: name })),
          ]}
          onChange={setManagerFilter}
        />

        <Input
          type="date"
          aria-label="Filter by event date"
          value={eventDateFilter}
          onChange={(e) => setEventDateFilter(e.target.value)}
          className="h-10 rounded-xl border-[#E9DFD1] bg-white text-xs text-[#302821]"
        />

        <BookingFilterSelect
          ariaLabel="Filter by payment status"
          value={paymentFilter}
          options={PAYMENT_FILTER_OPTIONS}
          onChange={(val) => setPaymentFilter(val as "ALL" | "PAID" | "UNPAID")}
        />

        <BookingFilterSelect
          ariaLabel="Filter by booking status"
          value={bookingStatusFilter}
          options={BOOKING_STATUS_OPTIONS}
          onChange={(val) =>
            setBookingStatusFilter(
              val as "ALL" | BookingStatus | "ISSUES_OR_FLAGGED",
            )
          }
        />
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7]">
        {isLoading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-16 animate-pulse rounded-xl bg-[#EFE8DB]"
              />
            ))}
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <ClipboardList size={32} className="mx-auto text-[#B77945]" />
            <p className="mt-3 font-serif text-lg font-semibold text-[#302821]">
              No matching bookings found
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={resetFilters}
              className="mt-4 border-[#D5C3AC] text-xs text-[#302821] hover:bg-[#EFE8DB]"
            >
              Clear Filters
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#EFE8DB] bg-[#F5EBDD]/60 text-xs uppercase tracking-wider text-[#6F655B]">
                  <th className="px-5 py-3.5 font-semibold">Package</th>
                  <th className="px-5 py-3.5 font-semibold">Customer</th>
                  <th className="px-5 py-3.5 font-semibold">Manager</th>
                  <th className="px-5 py-3.5 font-semibold">Event Date</th>
                  <th className="px-5 py-3.5 font-semibold">Total</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 font-semibold">Payment</th>
                  <th className="px-5 py-3.5 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE8DB]">
                {filteredBookings.map((booking) => (
                  <tr
                    key={booking._id}
                    className="transition hover:bg-[#F5EBDD]/30"
                  >
                    <td className="px-5 py-4">
                      <div className="space-y-1">
                        <Link
                          href={`/packages/${booking.packageId}`}
                          className="font-serif text-sm font-bold text-[#302821] transition hover:text-[#B77945] hover:underline"
                        >
                          {booking.packageName}
                        </Link>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs text-[#6F655B]">
                            {booking.category}
                          </span>
                          {booking.isFlagged && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-semibold text-red-700">
                              <Flag className="h-2.5 w-2.5" />
                              Flagged
                            </span>
                          )}
                          {booking.issueStatus === "OPEN" && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                              <ShieldAlert className="h-2.5 w-2.5" />
                              Open Issue
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium text-[#302821]">
                        {booking.customerName}
                      </p>
                      <p className="text-xs text-[#6F655B]">
                        {booking.customerEmail}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-[#6F655B]">
                      {getBusinessName(booking)}
                    </td>

                    <td className="px-5 py-4 text-xs text-[#6F655B]">
                      {new Date(booking.eventDate).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>

                    <td className="px-5 py-4 font-semibold text-[#8F5A2C]">
                      ৳{booking.totalAmount.toLocaleString("en-US")}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_BADGE[booking.status]}`}
                      >
                        {booking.status.replace("_", " ")}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                          booking.paymentStatus === "PAID"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-[#EEEAE5] text-[#6F655B]"
                        }`}
                      >
                        {booking.paymentStatus === "PAID" ? "Paid" : "Unpaid"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openDetails(booking)}
                          className="border-[#D5C3AC] text-xs cursor-pointer text-[#302821] hover:bg-[#EFE8DB]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </Button>

                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setModeratingBooking(booking)}
                          className="border-amber-300 text-xs cursor-pointer text-amber-800 hover:bg-amber-50"
                        >
                          <ShieldAlert className="h-3.5 w-3.5" />
                          Review
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <BookingDetailsModal
        booking={detailsBooking}
        onClose={() => setDetailsBooking(null)}
      />

      <BookingModerationDialog
        booking={moderatingBooking}
        onClose={() => setModeratingBooking(null)}
        onSaved={async () => {
          setModeratingBooking(null);
          setNotice({
            type: "success",
            text: "Booking moderation update saved.",
          });
          await reloadBookings();
        }}
      />
    </div>
  );
}
