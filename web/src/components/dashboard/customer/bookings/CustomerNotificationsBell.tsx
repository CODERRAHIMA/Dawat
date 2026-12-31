"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Bell,
  CalendarCheck2,
  CheckCheck,
  CheckCircle2,
  ChefHat,
  CreditCard,
  Truck,
  XCircle,
} from "lucide-react";
import type { BookingItem } from "@/components/dashboard/manager/bookings/booking.constants";
import type { CustomerTransaction } from "./customer-booking.constants";

interface NotificationEntry {
  id: string;
  title: string;
  message: string;
  time: number;
  tone: "success" | "warning" | "error" | "info";
  href: string;
}

const TONE_ICON = {
  success: CheckCircle2,
  warning: ChefHat,
  error: XCircle,
  info: CalendarCheck2,
} as const;

const TONE_BADGE = {
  success: "bg-[#E8F0E5] text-[#557A48]",
  warning: "bg-[#FDF0DD] text-[#B77945]",
  error: "bg-red-50 text-[#B5472E]",
  info: "bg-[#F5EBDD] text-[#8F5A2C]",
} as const;

const toTime = (value?: string) => {
  const parsed = value ? new Date(value).getTime() : 0;
  return Number.isFinite(parsed) ? parsed : 0;
};

const readSeenIds = (storageKey: string): string[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(storageKey);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
};

export default function CustomerNotificationsBell({
  customerId,
  bookings,
  transactions,
}: {
  customerId: string;
  bookings: BookingItem[];
  transactions: CustomerTransaction[];
}) {
  const storageKey = `dawat_seen_notifications_${customerId}`;
  const [open, setOpen] = useState(false);
  const [seenIds, setSeenIds] = useState<string[]>(() =>
    readSeenIds(storageKey),
  );

  const notifications = useMemo<NotificationEntry[]>(() => {
    const items: NotificationEntry[] = [];

    for (const b of bookings) {
      const stamp = toTime(
        (b as BookingItem & { updatedAt?: string }).updatedAt ?? b.createdAt,
      );
      const href = `/dashboard/customer/bookings/${b._id}`;

      if (b.status === "CONFIRMED") {
        items.push({
          id: `bk-${b._id}-CONFIRMED`,
          title: "Booking Request Accepted",
          message: `"${b.packageName}" has been confirmed by the catering manager.`,
          time: stamp,
          tone: "success",
          href,
        });
      } else if (b.status === "REJECTED") {
        items.push({
          id: `bk-${b._id}-REJECTED`,
          title: "Booking Request Declined",
          message: `"${b.packageName}" was declined by the catering manager.`,
          time: stamp,
          tone: "error",
          href,
        });
      } else if (b.status === "PREPARATION") {
        items.push({
          id: `bk-${b._id}-PREPARATION`,
          title: "Preparation Started",
          message: `Kitchen preparation is underway for "${b.packageName}".`,
          time: stamp,
          tone: "warning",
          href,
        });
      } else if (b.status === "IN_PROGRESS") {
        items.push({
          id: `bk-${b._id}-IN_PROGRESS`,
          title: "Event In Progress",
          message: `Catering service is currently live for "${b.packageName}".`,
          time: stamp,
          tone: "info",
          href,
        });
      } else if (b.status === "COMPLETED") {
        items.push({
          id: `bk-${b._id}-COMPLETED`,
          title: "Event Completed",
          message:
            b.paymentStatus === "PAID"
              ? `"${b.packageName}" is completed. Share a review on the booking page!`
              : `"${b.packageName}" is completed. Online Stripe payment is now unlocked.`,
          time: stamp,
          tone: "success",
          href,
        });
      }
    }

    for (const txn of transactions) {
      if (txn.status !== "PAID") continue;
      const stamp = toTime(txn.paidAt ?? txn.createdAt);
      items.push({
        id: `txn-${txn._id}-PAID`,
        title: "Payment Successful",
        message: `Paid ৳${Number(txn.amount || 0).toLocaleString("en-US")} (${txn.transactionId}) for "${txn.packageName}".`,
        time: stamp,
        tone: "success",
        href: `/dashboard/customer/bookings/${txn.bookingId}`,
      });
    }

    return items.sort((a, b) => b.time - a.time).slice(0, 10);
  }, [bookings, transactions]);

  const seenSet = useMemo(() => new Set(seenIds), [seenIds]);
  const unreadCount = useMemo(
    () => notifications.filter((item) => !seenSet.has(item.id)).length,
    [notifications, seenSet],
  );

  const markAllRead = () => {
    const merged = Array.from(
      new Set([...seenIds, ...notifications.map((item) => item.id)]),
    );
    setSeenIds(merged);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(merged));
    } catch {
      // Ignore storage quota errors
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Toggle booking notifications"
        className="relative inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-[#D5C3AC] bg-[#FFFCF7] px-3.5 text-xs font-semibold text-[#302821] transition hover:border-[#B77945] hover:bg-[#F5EBDD]"
      >
        <Bell size={16} className="text-[#B77945]" />
        <span>Notifications</span>
        {unreadCount > 0 && (
          <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-[#B5472E] px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <section
          aria-label="Recent booking and payment updates"
          className="absolute right-0 z-40 mt-2 w-[min(90vw,23rem)] overflow-hidden rounded-2xl border border-[#DFCBB2] bg-[#FFFCF7] shadow-[0_18px_48px_rgba(32,24,18,0.18)]"
        >
          <header className="flex items-center justify-between border-b border-[#EFE8DB] bg-[#F5EBDD]/70 px-4 py-3">
            <h2 className="font-serif text-sm font-bold text-[#302821]">
              Updates &amp; Alerts
            </h2>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-[#8F5A2C] hover:underline"
              >
                <CheckCheck size={13} />
                Mark all read
              </button>
            )}
          </header>

          {notifications.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs text-[#6F655B]">
              Booking accept/decline decisions, stage updates, and payment
              receipts will appear here.
            </div>
          ) : (
            <div className="max-h-80 divide-y divide-[#EFE8DB] overflow-y-auto">
              {notifications.map((item) => {
                const isUnread = !seenSet.has(item.id);
                const Icon = item.id.startsWith("txn-")
                  ? CreditCard
                  : item.id.endsWith("-IN_PROGRESS")
                    ? Truck
                    : TONE_ICON[item.tone];

                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={`flex items-start gap-3 px-4 py-3 text-left transition hover:bg-[#F5EBDD]/45 ${
                      isUnread ? "bg-[#FDF6EC]" : "bg-transparent"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl ${TONE_BADGE[item.tone]}`}
                    >
                      <Icon size={15} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[#302821]">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-[#6F655B]">
                        {item.message}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
