"use client";

import { useEffect, useState } from "react";
import {
  CalendarDays,
  ClipboardList,
  Loader2,
  Mail,
  Shield,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  API_BASE,
  ROLE_BADGE_STYLE,
  normalizeRole,
  type PlatformUser,
} from "./customer.constants";
import { getAuthHeaders } from "@/lib/auth-client";

interface CustomerBookingRow {
  _id: string;
  packageName: string;
  eventDate: string;
  guestCount: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
}

interface CustomerDetailsDialogProps {
  user: PlatformUser | null;
  onClose: () => void;
}

export default function CustomerDetailsDialog({
  user,
  onClose,
}: CustomerDetailsDialogProps) {
  const [bookings, setBookings] = useState<CustomerBookingRow[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const userId = user?._id ?? "";

  useEffect(() => {
    if (!userId) return;
    let active = true;

    const loadBookings = async () => {
      setIsLoading(true);
      try {
        const authHeaders = await getAuthHeaders();
        const res = await fetch(`${API_BASE}/bookings/customer/${userId}`, {
          headers: { ...authHeaders },
          cache: "no-store",
        });

        const json = await res.json();
        if (active) {
          setBookings(Array.isArray(json?.data) ? json.data : []);
        }
      } catch {
        if (active) setBookings([]);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void loadBookings();

    return () => {
      active = false;
    };
  }, [userId]);

  const role = user ? normalizeRole(user.role) : "customer";

  return (
    <Dialog
      open={Boolean(user)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto border-[#E9DFD1] bg-[#FFFCF7] sm:max-w-lg">
        {user && (
          <>
            <DialogHeader>
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${ROLE_BADGE_STYLE[role]}`}
                >
                  {role}
                </span>
              </div>
              <DialogTitle className="pt-1 font-serif text-2xl font-bold text-[#302821]">
                {user.name}
              </DialogTitle>
              <DialogDescription className="text-xs text-[#6F655B]">
                Individual account details and booking history
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 pt-2 text-xs text-[#6F655B]">
              <div className="space-y-2 rounded-xl border border-[#EFE8DB] bg-white p-4">
                <p className="flex items-center gap-2 text-[#302821]">
                  <Mail className="h-3.5 w-3.5 text-[#B77945]" />
                  {user.email}
                </p>
              </div>

              <div className="space-y-2.5 rounded-xl border border-[#EFE8DB] bg-white p-4">
                <h3 className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#81776D]">
                  <ClipboardList className="h-3.5 w-3.5 text-[#B77945]" />
                  Bookings ({bookings.length})
                </h3>

                {isLoading ? (
                  <div className="flex items-center gap-2 py-4">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading bookings...
                  </div>
                ) : bookings.length === 0 ? (
                  <p className="py-4 text-center">
                    No bookings submitted by this user yet.
                  </p>
                ) : (
                  <ul className="divide-y divide-[#EFE8DB]">
                    {bookings.map((booking) => (
                      <li
                        key={booking._id}
                        className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-serif text-sm font-bold text-[#302821]">
                            {booking.packageName}
                          </p>
                          <p className="inline-flex items-center gap-1.5 text-[11px]">
                            <CalendarDays className="h-3 w-3 text-[#B77945]" />
                            {new Date(booking.eventDate).toLocaleDateString(
                              "en-GB",
                              {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              },
                            )}{" "}
                            · {booking.status.replace("_", " ")}
                          </p>
                        </div>
                        <span className="shrink-0 font-semibold text-[#8F5A2C]">
                          ৳{booking.totalAmount.toLocaleString("en-US")}
                        </span>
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
