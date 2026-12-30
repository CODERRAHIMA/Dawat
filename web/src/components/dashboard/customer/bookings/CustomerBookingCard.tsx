"use client";

import Link from "next/link";
import {
  CalendarDays,
  CreditCard,
  Eye,
  Loader2,
  MapPin,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { BookingItem } from "@/components/dashboard/manager/bookings/booking.constants";
import { PROGRESS_STEPS, STATUS_BADGE } from "./customer-booking.constants";

interface CustomerBookingCardProps {
  booking: BookingItem;
  isPaying: boolean;
  onCancelClick: (booking: BookingItem) => void;
  onPayClick: (booking: BookingItem) => void;
}

export default function CustomerBookingCard({
  booking,
  isPaying,
  onCancelClick,
  onPayClick,
}: CustomerBookingCardProps) {
  const currentStepIndex = PROGRESS_STEPS.findIndex(
    (s) => s.status === booking.status,
  );
  const canPay =
    booking.status === "COMPLETED" && booking.paymentStatus === "UNPAID";

  return (
    <article className="space-y-4 rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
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
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGE[booking.status]}`}
            >
              {booking.status.replace("_", " ")}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                booking.paymentStatus === "PAID"
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-[#EEEAE5] text-[#6F655B]"
              }`}
            >
              {booking.paymentStatus === "PAID" ? "Paid" : "Unpaid"}
            </span>
          </div>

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
            <Link
              href={`/dashboard/customer/bookings/${booking._id}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#D5C3AC] bg-white px-3 text-xs font-medium text-[#302821] transition hover:bg-[#EFE8DB]"
            >
              <Eye className="h-4 w-4" />
              View Booking Details
            </Link>

            {booking.status === "PENDING" && (
              <Button
                type="button"
                variant="outline"
                onClick={() => onCancelClick(booking)}
                className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
              >
                Cancel Request
              </Button>
            )}

            {canPay && (
              <Button
                type="button"
                disabled={isPaying}
                onClick={() => onPayClick(booking)}
                className="bg-emerald-600 text-white hover:bg-emerald-700"
              >
                {isPaying ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CreditCard className="h-4 w-4" />
                )}
                Pay Full Amount
              </Button>
            )}
          </div>
        </div>
      </div>

      {currentStepIndex >= 0 && (
        <div className="grid grid-cols-5 gap-2 border-t border-[#EFE8DB] pt-4">
          {PROGRESS_STEPS.map((step, idx) => (
            <div key={step.status} className="space-y-1.5">
              <div
                className={`h-1.5 rounded-full ${
                  idx <= currentStepIndex ? "bg-[#B77945]" : "bg-[#E9DFD1]"
                }`}
              />
              <p
                className={`text-[11px] font-medium ${
                  idx <= currentStepIndex ? "text-[#302821]" : "text-[#9A8E81]"
                }`}
              >
                {step.label}
              </p>
            </div>
          ))}
        </div>
      )}
    </article>
  );
}
