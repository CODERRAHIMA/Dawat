"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ClipboardList,
  ExternalLink,
  Loader2,
  Mail,
  MapPin,
  Package,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { API_BASE, type ManagerBusiness } from "./manager.constants";

interface ManagerPackageRow {
  _id: string;
  name: string;
  category: string;
  pricePerPerson: number;
  status?: string;
  businessId?: string | { _id?: string } | null;
}

interface ManagerBookingRow {
  _id: string;
  packageName: string;
  customerName: string;
  eventDate: string;
  guestCount: number;
  totalAmount: number;
  status: string;
  businessId?: string | { _id?: string } | null;
}

function getRefId(ref?: string | { _id?: string } | null) {
  if (!ref) return "";
  return typeof ref === "string" ? ref : (ref._id ?? "");
}

interface ManagerDetailsDialogProps {
  manager: ManagerBusiness | null;
  onClose: () => void;
}

export default function ManagerDetailsDialog({
  manager,
  onClose,
}: ManagerDetailsDialogProps) {
  const [packages, setPackages] = useState<ManagerPackageRow[]>([]);
  const [bookings, setBookings] = useState<ManagerBookingRow[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const businessId = manager?._id ?? "";

  useEffect(() => {
    if (!businessId) return;
    let active = true;

    const loadAssociated = async () => {
      setIsLoading(true);
      try {
        const [pkgRes, bookingRes] = await Promise.all([
          fetch(`${API_BASE}/packages/admin/all`, { cache: "no-store" }),
          fetch(`${API_BASE}/bookings/admin/all`, { cache: "no-store" }),
        ]);
        const [pkgJson, bookingJson] = await Promise.all([
          pkgRes.json(),
          bookingRes.json(),
        ]);

        if (!active) return;

        const allPkgs: ManagerPackageRow[] = Array.isArray(pkgJson?.data)
          ? pkgJson.data
          : [];
        const allBookings: ManagerBookingRow[] = Array.isArray(
          bookingJson?.data,
        )
          ? bookingJson.data
          : [];

        setPackages(
          allPkgs.filter((item) => getRefId(item.businessId) === businessId),
        );
        setBookings(
          allBookings.filter(
            (item) => getRefId(item.businessId) === businessId,
          ),
        );
      } catch {
        if (active) {
          setPackages([]);
          setBookings([]);
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void loadAssociated();

    return () => {
      active = false;
    };
  }, [businessId]);

  return (
    <Dialog
      open={Boolean(manager)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto border-[#E9DFD1] bg-[#FFFCF7] sm:max-w-2xl">
        {manager && (
          <>
            <DialogHeader>
              <DialogTitle className="font-serif text-2xl font-bold text-[#302821]">
                {manager.businessName}
              </DialogTitle>
              <DialogDescription className="text-xs text-[#6F655B]">
                Manager business details, packages, and associated bookings
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 pt-2 text-xs text-[#6F655B]">
              <div className="flex flex-wrap gap-x-5 gap-y-2 rounded-xl border border-[#EFE8DB] bg-white p-4">
                <span className="inline-flex items-center gap-1.5 text-[#302821]">
                  <Mail className="h-3.5 w-3.5 text-[#B77945]" />
                  {manager.email}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#B77945]" />
                  {manager.address || "Address not provided"}
                </span>
              </div>

                            <Tabs defaultValue="packages" className="w-full space-y-4">
                <TabsList className="grid h-auto w-full grid-cols-2 gap-1.5 rounded-2xl border border-[#D9C9B5] bg-[#F5EBDD] p-1.5 shadow-sm group-data-[orientation=horizontal]/tabs:h-auto">
                  <TabsTrigger
                    value="packages"
                    className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-[#6F655B] transition-colors data-[state=active]:bg-[#B77945] data-[state=active]:text-white data-[state=active]:shadow-sm data-active:bg-[#B77945] data-active:text-white data-active:hover:text-white data-active:shadow-sm"
                  >
                    <Package className="h-4 w-4 shrink-0" />
                    <span>Packages ({packages.length})</span>
                  </TabsTrigger>
                  <TabsTrigger
                    value="bookings"
                    className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-[#6F655B] transition-colors data-[state=active]:bg-[#B77945] data-[state=active]:text-white data-[state=active]:shadow-sm data-active:bg-[#B77945] data-active:text-white data-active:hover:text-white data-active:shadow-sm"
                  >
                    <ClipboardList className="h-4 w-4 shrink-0" />
                    <span>Bookings ({bookings.length})</span>
                  </TabsTrigger>
                </TabsList>

                <TabsContent
                  value="packages"
                  className="mt-0 focus-visible:outline-none"
                >
                  {isLoading ? (
                    <div className="flex items-center gap-2 py-6 text-xs">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Loading packages...
                    </div>
                  ) : packages.length === 0 ? (
                    <p className="rounded-xl border border-[#EFE8DB] bg-white py-8 text-center text-xs">
                      No packages created by this manager yet.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#EFE8DB] rounded-xl border border-[#EFE8DB] bg-white">
                      {packages.map((pkg) => (
                        <div
                          key={pkg._id}
                          className="flex items-center justify-between gap-3 px-4 py-3"
                        >
                          <div className="min-w-0">
                            <Link
                              href={`/packages/${pkg._id}`}
                              className="inline-flex items-center gap-1 font-serif text-sm font-bold text-[#302821] hover:text-[#B77945] hover:underline"
                            >
                              {pkg.name}
                              <ExternalLink className="h-3 w-3" />
                            </Link>
                            <p className="text-[11px] text-[#6F655B]">
                              {pkg.category} · {pkg.status ?? "PUBLISHED"}
                            </p>
                          </div>
                          <span className="shrink-0 font-semibold text-[#8F5A2C]">
                            ৳{pkg.pricePerPerson.toLocaleString("en-US")} / person
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent
                  value="bookings"
                  className="mt-0 focus-visible:outline-none"
                >
                  {isLoading ? (
                    <div className="flex items-center gap-2 py-6 text-xs">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Loading bookings...
                    </div>
                  ) : bookings.length === 0 ? (
                    <p className="rounded-xl border border-[#EFE8DB] bg-white py-8 text-center text-xs">
                      No bookings received by this manager yet.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#EFE8DB] rounded-xl border border-[#EFE8DB] bg-white">
                      {bookings.map((booking) => (
                        <div
                          key={booking._id}
                          className="flex items-center justify-between gap-3 px-4 py-3"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-serif text-sm font-bold text-[#302821]">
                              {booking.packageName}
                            </p>
                            <p className="text-[11px] text-[#6F655B]">
                              {booking.customerName} · {booking.guestCount}{" "}
                              guests · {booking.status.replace("_", " ")}
                            </p>
                          </div>
                          <span className="shrink-0 font-semibold text-[#8F5A2C]">
                            ৳{booking.totalAmount.toLocaleString("en-US")}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>
              </Tabs>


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
