export type BookingStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PREPARATION"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "REJECTED"
  | "CANCELLED";

export interface BookingItem {
  _id: string;
  packageId: string;
  packageName: string;
  category: string;
  businessId: string;
  managerId: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  eventDate: string;
  eventLocation: string;
  guestCount: number;
  pricePerPerson: number;
  totalAmount: number;
  specialNotes?: string;
  status: BookingStatus;
  paymentStatus: "UNPAID" | "PAID";
  createdAt?: string;
}

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
  "http://localhost:8080/api/v1";

export const REQUEST_TABS: { label: string; value: "PENDING" | "REJECTED" | "ALL" }[] = [
  { label: "Pending", value: "PENDING" },
  { label: "Rejected", value: "REJECTED" },
  { label: "All Requests", value: "ALL" },
];
