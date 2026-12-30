import type { BookingStatus } from "@/components/dashboard/manager/bookings/booking.constants";

export type CustomerBookingTab =
  | "ALL"
  | "PENDING"
  | "ACTIVE"
  | "COMPLETED"
  | "CLOSED";

export type TransactionStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";

export interface CustomerTransaction {
  _id: string;
  transactionId: string;
  bookingId: string;
  packageName: string;
  amount: number;
  currency?: string;
  status: TransactionStatus;
  paidAt?: string | null;
  createdAt?: string;
}

export const CUSTOMER_TABS: { label: string; value: CustomerBookingTab }[] = [
  { label: "All", value: "ALL" },
  { label: "Pending", value: "PENDING" },
  { label: "Active", value: "ACTIVE" },
  { label: "Completed", value: "COMPLETED" },
  { label: "Cancelled / Rejected", value: "CLOSED" },
];

export const PROGRESS_STEPS: { status: BookingStatus; label: string }[] = [
  { status: "PENDING", label: "Pending" },
  { status: "CONFIRMED", label: "Confirmed" },
  { status: "PREPARATION", label: "Preparation" },
  { status: "IN_PROGRESS", label: "In Progress" },
  { status: "COMPLETED", label: "Completed" },
];

export const STATUS_BADGE: Record<BookingStatus, string> = {
  PENDING: "bg-[#FDF0DD] text-[#B77945]",
  CONFIRMED: "bg-[#F5EBDD] text-[#8F5A2C]",
  PREPARATION: "bg-[#FDF0DD] text-[#B77945]",
  IN_PROGRESS: "bg-sky-100 text-sky-800",
  COMPLETED: "bg-[#E8F0E5] text-[#557A48]",
  REJECTED: "bg-red-100 text-red-700",
  CANCELLED: "bg-[#EEEAE5] text-[#6F655B]",
};

export const TXN_BADGE: Record<TransactionStatus, string> = {
  PENDING: "bg-[#FDF0DD] text-[#B77945]",
  PAID: "bg-emerald-100 text-emerald-800",
  FAILED: "bg-red-100 text-red-700",
  REFUNDED: "bg-[#EEEAE5] text-[#6F655B]",
};
