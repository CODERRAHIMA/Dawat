"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, CalendarDays, CheckCircle2, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getAuthHeaders, useSession } from "@/lib/auth-client";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
  "http://localhost:8080/api/v1";

type Props = {
  packageId: string;
  packageName: string;
  pricePerPerson: number;
  minGuests: number;
  maxGuests?: number | null;
  className?: string;
};

export default function BookPackageButton({
  packageId,
  packageName,
  pricePerPerson,
  minGuests,
  maxGuests,
  className,
}: Props) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const user = session?.user;

  const userRole = String(
    (user as { role?: string } | undefined)?.role ?? "customer",
  )
    .trim()
    .toLowerCase();
  const isNonCustomer = Boolean(user?.id) && userRole !== "customer";

  const [open, setOpen] = useState(false);
  const [customerPhone, setCustomerPhone] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [guestCount, setGuestCount] = useState(String(minGuests));
  const [specialNotes, setSpecialNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeBookingPackageId, setActiveBookingPackageId] = useState<
    string | null
  >(null);
  const [checkedCustomerId, setCheckedCustomerId] = useState<string | null>(
    null,
  );
  const [errorText, setErrorText] = useState<string | null>(null);
  const [submittedTotal, setSubmittedTotal] = useState<number | null>(null);
  const hasActiveBooking =
    Boolean(user?.id) &&
    !isNonCustomer &&
    checkedCustomerId === user?.id &&
    activeBookingPackageId === packageId;
  const isCheckingBooking =
    Boolean(user?.id) && !isNonCustomer && checkedCustomerId !== user?.id;

  const parsedGuests = Number.parseInt(guestCount, 10) || 0;
  const estimatedTotal = parsedGuests > 0 ? parsedGuests * pricePerPerson : 0;
  const todayDate = new Date().toISOString().split("T")[0];

  useEffect(() => {
    if (!user?.id || isNonCustomer) {
      return;
    }

    let cancelled = false;
    const checkActiveBooking = async () => {
      setActiveBookingPackageId(null);

      try {
        const authHeaders = await getAuthHeaders();
        const res = await fetch(`${API_BASE}/bookings/customer/${user.id}`, {
          headers: { ...authHeaders },
          cache: "no-store",
        });
        const json = await res.json();

        if (!res.ok) return;

        const bookings = Array.isArray(json?.data) ? json.data : [];
        const activeStatuses = new Set([
          "PENDING",
          "CONFIRMED",
          "PREPARATION",
          "IN_PROGRESS",
        ]);
        const alreadyBooked = bookings.some(
          (booking: { packageId?: string; status?: string }) => {
            const bookingPackageId =
              typeof booking.packageId === "string"
                ? booking.packageId
                : String(booking.packageId ?? "");

            return (
              bookingPackageId === packageId &&
              activeStatuses.has(String(booking.status ?? "").toUpperCase())
            );
          },
        );

        if (!cancelled) {
          setActiveBookingPackageId(alreadyBooked ? packageId : null);
        }
      } catch {
        if (!cancelled) setActiveBookingPackageId(null);
      } finally {
        if (!cancelled) setCheckedCustomerId(user.id);
      }
    };

    void checkActiveBooking();

    return () => {
      cancelled = true;
    };
  }, [isNonCustomer, packageId, user?.id]);

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) {
      setErrorText(null);
      setSubmittedTotal(null);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorText(null);

    if (!user?.id || !user.email) {
      setErrorText("Please sign in first to submit a booking request.");
      return;
    }

    if (parsedGuests < minGuests) {
      setErrorText(`Minimum guest count is ${minGuests}.`);
      return;
    }

    if (maxGuests && parsedGuests > maxGuests) {
      setErrorText(`Maximum guest count is ${maxGuests}.`);
      return;
    }

    if (!customerPhone.trim() || !eventDate || !eventLocation.trim()) {
      setErrorText(
        "Phone number, event date, and event location are required.",
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch(`${API_BASE}/bookings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders,
        },
        body: JSON.stringify({
          packageId,
          customerId: user.id,
          customerName: user.name || "Customer",
          customerEmail: user.email,
          customerPhone: customerPhone.trim(),
          eventDate,
          eventLocation: eventLocation.trim(),
          guestCount: parsedGuests,
          specialNotes: specialNotes.trim(),
        }),
      });

      const json = await res.json();

      if (!res.ok) {
        setErrorText(json?.message || "Could not submit booking request.");
        return;
      }

      setSubmittedTotal(
        typeof json?.data?.totalAmount === "number"
          ? json.data.totalAmount
          : estimatedTotal,
      );
      setCustomerPhone("");
      setEventDate("");
      setEventLocation("");
      setGuestCount(String(minGuests));
      setSpecialNotes("");
      setActiveBookingPackageId(packageId);
    } catch {
      setErrorText("Network error while submitting booking request.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        disabled={isNonCustomer || hasActiveBooking || isCheckingBooking}
        title={
          isNonCustomer
            ? "Only customer accounts can book catering packages."
            : hasActiveBooking
              ? "You already have an active booking for this package."
              : isCheckingBooking
                ? "Checking your existing bookings..."
                : undefined
        }
        onClick={() => {
          if (isNonCustomer || hasActiveBooking || isCheckingBooking) return;
          setOpen(true);
        }}
        className={
          className ??
          "inline-flex w-full cursor-pointer items-center justify-center gap-3 rounded-xl bg-[#B77945] px-7 py-4 text-[15px] font-semibold text-white shadow-sm transition-all duration-300 hover:bg-[#98663A] hover:shadow-md disabled:cursor-not-allowed disabled:bg-[#C9BEB0] disabled:text-[#6F655B] disabled:hover:bg-[#C9BEB0] disabled:hover:shadow-none sm:w-auto"
        }
      >
        <CalendarDays size={19} />
        {isCheckingBooking
          ? "Checking Booking..."
          : hasActiveBooking
            ? "Already Booked"
            : "Book This Package"}
        <ArrowRight size={18} />
      </button>

      {isNonCustomer && (
        <p className="mt-2 text-xs text-[#81776D]">
          Only customer accounts can book catering packages.
        </p>
      )}

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="max-h-[90vh] overflow-y-auto border-[#E9DFD1] bg-[#FFFCF7] sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl font-bold text-[#302821]">
              Request Booking
            </DialogTitle>
            <DialogDescription className="text-xs text-[#6F655B]">
              {packageName} · ৳{pricePerPerson.toLocaleString("en-US")} per
              person (pay online after event completion)
            </DialogDescription>
          </DialogHeader>

          {!user?.id ? (
            <div className="space-y-4 py-4 text-center">
              <p className="text-sm text-[#6F655B]">
                Please sign in to your account to submit a catering booking
                request.
              </p>
              <Link
                href={`/login?returnTo=${encodeURIComponent(pathname)}`}
                className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-[#B77945] px-2.5 text-sm font-medium text-white transition-all hover:bg-[#98663A]"
              >
                Sign In to Continue
              </Link>
            </div>
          ) : submittedTotal !== null ? (
            <div className="space-y-4 py-4 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
              <div>
                <h3 className="font-serif text-lg font-bold text-[#302821]">
                  Booking Request Sent
                </h3>
                <p className="mt-1 text-sm text-[#6F655B]">
                  Your request is pending manager approval. Fixed total:{" "}
                  <span className="font-semibold text-[#302821]">
                    ৳{submittedTotal.toLocaleString("en-US")}
                  </span>
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                <Button className="bg-[#302821] text-white hover:bg-[#B77945]">
                  <Link href="/dashboard/customer/bookings">
                    View My Bookings
                  </Link>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleOpenChange(false)}
                  className="border-[#D5C3AC] text-[#302821]"
                >
                  Close
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 pt-2">
              {errorText && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                  {errorText}
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="booking-phone" className="text-[#302821]">
                    Contact Phone
                  </Label>
                  <Input
                    id="booking-phone"
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="017XXXXXXXX"
                    className="border-[#D5C3AC] bg-white text-[#302821]"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="booking-date" className="text-[#302821]">
                    Event Date
                  </Label>
                  <Input
                    id="booking-date"
                    type="date"
                    required
                    min={todayDate}
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="border-[#D5C3AC] bg-white text-[#302821]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="booking-guests" className="text-[#302821]">
                    Guest Count ({minGuests}
                    {maxGuests ? `–${maxGuests}` : "+"})
                  </Label>
                  <Input
                    id="booking-guests"
                    type="number"
                    required
                    min={minGuests}
                    max={maxGuests ?? undefined}
                    value={guestCount}
                    onChange={(e) => setGuestCount(e.target.value)}
                    className="border-[#D5C3AC] bg-white text-[#302821]"
                  />
                </div>

                <div className="flex flex-col justify-center rounded-xl border border-[#EFE8DB] bg-[#F5EBDD]/60 px-3.5 py-2">
                  <span className="text-[11px] uppercase tracking-wider text-[#81776D]">
                    Estimated Total
                  </span>
                  <span className="font-serif text-lg font-bold text-[#8F5A2C]">
                    ৳{estimatedTotal.toLocaleString("en-US")}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="booking-location" className="text-[#302821]">
                  Event Venue / Address
                </Label>
                <Input
                  id="booking-location"
                  type="text"
                  required
                  value={eventLocation}
                  onChange={(e) => setEventLocation(e.target.value)}
                  placeholder="e.g. Aman Ullah Convention Center, Sylhet"
                  className="border-[#D5C3AC] bg-white text-[#302821]"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="booking-notes" className="text-[#302821]">
                  Special Notes (Optional)
                </Label>
                <Textarea
                  id="booking-notes"
                  rows={3}
                  value={specialNotes}
                  onChange={(e) => setSpecialNotes(e.target.value)}
                  placeholder="Dietary preferences, serving time, or setup details..."
                  className="border-[#D5C3AC] bg-white text-[#302821]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-[#EFE8DB] pt-4">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isSubmitting}
                  onClick={() => handleOpenChange(false)}
                  className="border-[#D5C3AC] text-[#302821]"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-[#B77945] text-white hover:bg-[#98663A]"
                >
                  {isSubmitting && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Submit Request
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
