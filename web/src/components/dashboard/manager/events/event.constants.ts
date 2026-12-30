import type { BookingStatus } from "@/components/dashboard/manager/bookings/booking.constants";

export type EventLifecycleStatus =
  | "CONFIRMED"
  | "PREPARATION"
  | "IN_PROGRESS"
  | "COMPLETED";

export const EVENT_STATUSES: EventLifecycleStatus[] = [
  "CONFIRMED",
  "PREPARATION",
  "IN_PROGRESS",
  "COMPLETED",
];

export const EVENT_TABS: {
  label: string;
  value: "ALL" | EventLifecycleStatus;
}[] = [
  { label: "All Events", value: "ALL" },
  { label: "Confirmed", value: "CONFIRMED" },
  { label: "Preparation", value: "PREPARATION" },
  { label: "In Progress", value: "IN_PROGRESS" },
  { label: "Completed", value: "COMPLETED" },
];

export const NEXT_STEP_MAP: Partial<
  Record<BookingStatus, { status: EventLifecycleStatus; label: string }>
> = {
  CONFIRMED: { status: "PREPARATION", label: "Start Preparation" },
  PREPARATION: { status: "IN_PROGRESS", label: "Mark In Progress" },
  IN_PROGRESS: { status: "COMPLETED", label: "Mark Completed" },
};

export const EVENT_BADGE_STYLE: Record<EventLifecycleStatus, string> = {
  CONFIRMED: "bg-[#F5EBDD] text-[#8F5A2C]",
  PREPARATION: "bg-[#FDF0DD] text-[#B77945]",
  IN_PROGRESS: "bg-sky-100 text-sky-800",
  COMPLETED: "bg-[#E8F0E5] text-[#557A48]",
};
