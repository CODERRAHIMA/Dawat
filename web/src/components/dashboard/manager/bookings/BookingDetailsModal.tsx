"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  ExternalLink,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Users,
  Utensils,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { API_BASE, type BookingItem } from "./booking.constants";

interface IncludedMenuItem {
  _id?: string;
  name: string;
  description?: string;
  category?: string;
}

interface BookingDetailsModalProps {
  booking: BookingItem | null;
  onClose: () => void;
}

export default function BookingDetailsModal({
  booking,
  onClose,
}: BookingDetailsModalProps) {
  const [menuItems, setMenuItems] = useState<IncludedMenuItem[]>([]);
  const [isLoadingMenu, setIsLoadingMenu] = useState(false);

  const packageId = booking?.packageId ?? "";

  useEffect(() => {
    if (!packageId) return;

    let active = true;

    const loadPackageMenu = async () => {
      setIsLoadingMenu(true);
      try {
        const res = await fetch(`${API_BASE}/packages/${packageId}`, {
          cache: "no-store",
        });
        const json = await res.json();
        const items = json?.data?.menuItems;
        if (active) {
          setMenuItems(Array.isArray(items) ? items : []);
        }
      } catch {
        if (active) {
          setMenuItems([]);
        }
      } finally {
        if (active) {
          setIsLoadingMenu(false);
        }
      }
    };

    void loadPackageMenu();

    return () => {
      active = false;
    };
  }, [packageId]);

  return (
    <Dialog
      open={Boolean(booking)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto border-[#E9DFD1] bg-[#FFFCF7] sm:max-w-xl">
        {booking && (
          <>
            <DialogHeader>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#F5EBDD] px-2.5 py-0.5 text-xs font-semibold text-[#B77945]">
                  {booking.category}
                </span>
                <span className="rounded-full bg-[#EFE8DB] px-2.5 py-0.5 text-xs font-semibold text-[#302821]">
                  {booking.status}
                </span>
                <span className="rounded-full bg-[#F5EBDD] px-2.5 py-0.5 text-xs font-semibold text-[#6F655B]">
                  {booking.paymentStatus}
                </span>
              </div>

              <DialogTitle className="pt-1 font-serif text-2xl font-bold text-[#302821]">
                {booking.packageName}
              </DialogTitle>
              <DialogDescription className="text-xs text-[#6F655B]">
                Booking ID: {booking._id}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-5 pt-2 text-sm">
              {/* Customer Details */}
              <div className="rounded-xl border border-[#EFE8DB] bg-white p-4 space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#81776D]">
                  Customer Information
                </h3>
                <p className="font-semibold text-[#302821]">
                  {booking.customerName}
                </p>
                <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-[#6F655B]">
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-[#B77945]" />
                    {booking.customerPhone}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-[#B77945]" />
                    {booking.customerEmail}
                  </span>
                </div>
              </div>

              {/* Event & Pricing Breakdown */}
              <div className="rounded-xl border border-[#EFE8DB] bg-white p-4 space-y-2.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#81776D]">
                  Event & Fixed Pricing
                </h3>
                <div className="grid gap-2 text-xs text-[#6F655B] sm:grid-cols-2">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="h-3.5 w-3.5 text-[#B77945]" />
                    {new Date(booking.eventDate).toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-[#B77945]" />
                    {booking.guestCount} guests
                  </span>
                  <span className="inline-flex items-center gap-1.5 sm:col-span-2">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[#B77945]" />
                    {booking.eventLocation}
                  </span>
                </div>

                <div className="flex items-center justify-between border-t border-[#EFE8DB] pt-2.5 text-xs">
                  <span className="text-[#6F655B]">
                    ৳{booking.pricePerPerson.toLocaleString("en-US")} ×{" "}
                    {booking.guestCount} guests
                  </span>
                  <span className="font-serif text-lg font-bold text-[#8F5A2C]">
                    ৳{booking.totalAmount.toLocaleString("en-US")}
                  </span>
                </div>

                {booking.specialNotes && (
                  <p className="rounded-lg bg-[#F5EBDD]/50 px-3 py-2 text-xs text-[#6F655B]">
                    <span className="font-semibold text-[#302821]">Note: </span>
                    {booking.specialNotes}
                  </p>
                )}
              </div>

              {/* Included Menu Items */}
              <div className="rounded-xl border border-[#EFE8DB] bg-white p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#81776D]">
                    <Utensils className="h-3.5 w-3.5 text-[#B77945]" />
                    Included Menu Items
                  </h3>
                  <Link
                    href={`/packages/${booking.packageId}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#B77945] hover:underline"
                  >
                    Open Package Page
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>

                {isLoadingMenu ? (
                  <div className="flex items-center gap-2 py-2 text-xs text-[#6F655B]">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Loading menu items...
                  </div>
                ) : menuItems.length === 0 ? (
                  <p className="text-xs text-[#6F655B]">
                    No menu item details found for this package.
                  </p>
                ) : (
                  <ul className="divide-y divide-[#EFE8DB]">
                    {menuItems.map((item, idx) => (
                      <li
                        key={item._id ?? `${item.name}-${idx}`}
                        className="py-2 first:pt-0 last:pb-0"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-semibold text-[#302821]">
                            {item.name}
                          </p>
                          {item.category && (
                            <span className="rounded-full bg-[#F5EBDD] px-2 py-0.5 text-[10px] font-medium text-[#8F5A2C]">
                              {item.category}
                            </span>
                          )}
                        </div>
                        {item.description && (
                          <p className="mt-0.5 text-xs text-[#6F655B]">
                            {item.description}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="flex justify-end border-t border-[#EFE8DB] pt-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  className="border-[#D5C3AC] text-[#302821]"
                >
                  Close
                </Button>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
