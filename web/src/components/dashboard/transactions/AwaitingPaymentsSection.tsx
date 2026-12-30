"use client";

import { useState } from "react";
import { CalendarDays, Clock, Eye, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import BookingDetailsModal from "@/components/dashboard/manager/bookings/BookingDetailsModal";
import type { BookingItem } from "@/components/dashboard/manager/bookings/booking.constants";

interface AwaitingPaymentsSectionProps {
  bookings: BookingItem[];
  isLoading: boolean;
  subtitle?: string;
}

export default function AwaitingPaymentsSection({
  bookings,
  isLoading,
  subtitle = "Customers can pay the full balance online once an event is completed.",
}: AwaitingPaymentsSectionProps) {
  const [selectedBooking, setSelectedBooking] = useState<BookingItem | null>(
    null,
  );

  return (
    <section className="overflow-hidden rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7]">
      <div className="flex items-center gap-2.5 border-b border-[#E9DFD1] bg-[#F5EBDD]/60 px-5 py-4">
        <Clock className="h-5 w-5 shrink-0 text-[#B77945]" />
        <div>
          <h2 className="font-serif text-lg font-bold text-[#302821]">
            Completed Bookings Awaiting Payment
          </h2>
          <p className="text-xs text-[#6F655B]">{subtitle}</p>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3 p-4">
          {Array.from({ length: 2 }).map((_, idx) => (
            <div
              key={idx}
              className="h-20 animate-pulse rounded-xl bg-[#EFE8DB]"
            />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-[#6F655B]">
          No completed bookings are awaiting payment right now.
        </p>
      ) : (
        <div className="space-y-3 p-4">
          {bookings.map((booking) => (
            <article
              key={booking._id}
              className="flex flex-col gap-3 rounded-xl border border-[#EFE8DB] bg-white p-4 transition hover:border-[#D5C3AC] sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 space-y-1.5">
                <p className="font-serif text-base font-bold text-[#302821]">
                  {booking.packageName}
                </p>

                <p className="text-xs text-[#302821]">
                  <span className="font-semibold">{booking.customerName}</span>
                  {booking.customerPhone ? ` · ${booking.customerPhone}` : ""}
                  {booking.customerEmail ? (
                    <span className="text-[#6F655B]">
                      {" "}
                      ({booking.customerEmail})
                    </span>
                  ) : null}
                </p>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6F655B]">
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-[#B77945]" />
                    {booking.guestCount} guests
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="h-3.5 w-3.5 text-[#B77945]" />
                    {new Date(booking.eventDate).toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 border-t border-[#EFE8DB] pt-3 sm:shrink-0 sm:border-t-0 sm:pt-0">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedBooking(booking)}
                  className="border-[#D5C3AC] text-xs text-[#302821] hover:bg-[#EFE8DB]"
                >
                  <Eye className="h-3.5 w-3.5" />
                  View Details
                </Button>

                <span className="rounded-full bg-[#FDF0DD] px-2.5 py-1 text-xs font-semibold text-[#B77945]">
                  Unpaid
                </span>

                <span className="font-serif text-lg font-bold text-[#8F5A2C]">
                  ৳{booking.totalAmount.toLocaleString("en-US")}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      <BookingDetailsModal
        booking={selectedBooking}
        onClose={() => setSelectedBooking(null)}
      />
    </section>
  );
}
