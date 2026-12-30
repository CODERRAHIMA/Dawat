"use client";

import Link from "next/link";
import { XCircle } from "lucide-react";

export default function PaymentCancelPage() {
  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] p-8 text-center">
      <XCircle className="mx-auto h-10 w-10 text-[#B77945]" />
      <h1 className="mt-4 font-serif text-2xl font-bold text-[#302821]">
        Payment Cancelled
      </h1>
      <p className="mt-2 text-sm text-[#6F655B]">
        No charge was made. You can complete your payment anytime from your
        completed booking.
      </p>

      <Link
        href="/dashboard/customer/bookings"
        className="mt-6 inline-flex h-10 items-center justify-center rounded-xl bg-[#B77945] px-5 text-sm font-semibold text-white transition hover:bg-[#98663A]"
      >
        Return to My Bookings
      </Link>
    </div>
  );
}
