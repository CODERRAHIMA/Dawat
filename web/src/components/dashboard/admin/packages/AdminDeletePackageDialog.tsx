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

export interface AdminPackageRow {
  _id: string;
  name: string;
  category: string;
  pricePerPerson: number;
  minGuests: number;
  maxGuests?: number | null;
  images?: string[];
  status?: "PUBLISHED" | "DRAFT";
  isActive?: boolean;
  businessId?: {
    _id?: string;
    businessName?: string;
    email?: string;
  } | null;
}

interface AdminDeletePackageDialogProps {
  pkg: AdminPackageRow | null;
  isDeleting: boolean;
  errorMessage: string | null;
  onCancel: () => void;
  onConfirm: () => Promise<void>;
}

export default function AdminDeletePackageDialog({
  pkg,
  isDeleting,
  errorMessage,
  onCancel,
  onConfirm,
}: AdminDeletePackageDialogProps) {
  return (
    <Dialog
      open={Boolean(pkg)}
      onOpenChange={(open) => {
        if (!open && !isDeleting) onCancel();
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
                Remove &ldquo;{pkg?.name}&rdquo;?
              </DialogTitle>
              <DialogDescription className="mt-1 text-xs text-[#6F655B]">
                Packages linked to existing bookings cannot be deleted to keep
                historical records intact. Use Hide instead if needed.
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
            disabled={isDeleting}
            onClick={onCancel}
            className="border-[#D5C3AC] text-[#302821]"
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={isDeleting}
            onClick={() => void onConfirm()}
            className="bg-red-600 text-white hover:bg-red-700"
          >
            {isDeleting && <Loader2 className="h-4 w-4 animate-spin" />}
            Remove Package
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
