"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";

import type { ManagerPackage } from "@/lib/package-options";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getAuthHeaders } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type Props = {
  pkg: ManagerPackage | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  email?: string;
  onSuccess: () => Promise<void> | void;
};

export default function DeletePackageDialog({
  pkg,
  open,
  onOpenChange,
  email,
  onSuccess,
}: Props) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async () => {
    if (!pkg || !email) return;

    try {
      setDeleting(true);
      setError(null);

      const authHeaders = await getAuthHeaders();
      const res = await fetch(
        `${API_URL}/packages/${pkg._id}?email=${encodeURIComponent(email)}`,
        {
          method: "DELETE",
          headers: { ...authHeaders },
        },
      );

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.message || "Failed to delete package.");
      }

      onOpenChange(false);
      await onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!deleting) {
          setError(null);
          onOpenChange(nextOpen);
        }
      }}
    >
      <DialogContent className="rounded-2xl border-[#E9DFD1] bg-[#FFFCF7] sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl font-bold text-[#302821]">
            Delete Package
          </DialogTitle>
          <DialogDescription className="text-sm text-[#6F655B]">
            Are you sure you want to delete{" "}
            <span className="font-semibold text-[#302821]">{pkg?.name}</span>?
            This will also remove all included menu items. Packages with
            existing bookings cannot be deleted and should be marked unavailable
            instead.
          </DialogDescription>
        </DialogHeader>

        {error && (
          <div className="rounded-xl border border-[#B5472E]/30 bg-[#B5472E]/10 px-4 py-2.5 text-sm text-[#8F3520]">
            {error}
          </div>
        )}

        <DialogFooter className="gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            disabled={deleting}
            onClick={() => onOpenChange(false)}
            className="h-10 rounded-xl border-[#E9DFD1] bg-white px-4 text-[#44382E]"
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={deleting}
            onClick={handleDelete}
            className="h-10 rounded-xl bg-[#B5472E] px-5 font-semibold text-white hover:bg-[#963A25]"
          >
            {deleting && <Loader2 size={15} className="mr-2 animate-spin" />}
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
