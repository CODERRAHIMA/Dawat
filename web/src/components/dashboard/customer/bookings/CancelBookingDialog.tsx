"use client";

import { AlertTriangle, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { BookingItem } from "@/components/dashboard/manager/bookings/booking.constants";

interface CancelBookingDialogProps {
  booking: BookingItem | null;
  isCancelling: boolean;
  errorMessage: string | null;
  onCancel: () => void;
  onConfirm: () => Promise<void>;
}

export default function CancelBookingDialog({
  booking,
  isCancelling,
  errorMessage,
  onCancel,
  onConfirm,
}: CancelBookingDialogProps) {
  return (
    <Dialog
      open={Boolean(booking)}
      onOpenChange={(open) => {
        if (!open && !isCancelling) onCancel();
      }}
    >
      <DialogContent className="border-[#E9DFD1] bg-[#FFFCF7] sm:max-w-md">
        <DialogHeader>
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
              <AlertTriangle size={20} />
            </div>
            <div>
              <DialogTitle className="font-serif text-lg font-bold text-[#302821]">
                Cancel &ldquo;{booking?.packageName}&rdquo;?
              </DialogTitle>
              <DialogDescription className="mt-1 text-xs text-[#6F655B]">
                Only pending booking requests can be cancelled. Once cancelled,
                you will need to submit a new request if your plans change.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {errorMessage && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
            {errorMessage}
          </div>
        )}

        <div className="flex justify-end gap-2 border-t border-[#EFE8DB] pt-4">
          <Button
            type="button"
            variant="outline"
            disabled={isCancelling}
            onClick={onCancel}
            className="border-[#D5C3AC] text-[#302821]"
          >
            Keep Booking
          </Button>
          <Button
            type="button"
            disabled={isCancelling}
            onClick={() => void onConfirm()}
            className="bg-red-600 text-white hover:bg-red-700"
          >
            {isCancelling && <Loader2 className="h-4 w-4 animate-spin" />}
            Cancel Booking
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
