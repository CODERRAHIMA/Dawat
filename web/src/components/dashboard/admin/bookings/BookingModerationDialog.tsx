"use client";

import { useState, type FormEvent } from "react";
import { Loader2, ShieldAlert } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { API_BASE } from "@/components/dashboard/manager/bookings/booking.constants";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getAuthHeaders } from "@/lib/auth-client";

export type IssueStatus = "NONE" | "OPEN" | "RESOLVED";

const ISSUE_STATUS_OPTIONS: { label: string; value: IssueStatus }[] = [
  { label: "No Issue", value: "NONE" },
  { label: "Open Issue", value: "OPEN" },
  { label: "Resolved", value: "RESOLVED" },
];

export interface ModeratableBooking {
  _id: string;
  packageName: string;
  customerName: string;
  status: string;
  reportedIssue?: string;
  issueStatus?: IssueStatus;
  isFlagged?: boolean;
  adminNote?: string;
}

interface ModerationFormProps {
  booking: ModeratableBooking;
  onClose: () => void;
  onSaved: () => Promise<void>;
}

function ModerationForm({ booking, onClose, onSaved }: ModerationFormProps) {
  const [issueStatus, setIssueStatus] = useState<IssueStatus>(
    booking.issueStatus ?? "NONE",
  );
  const [reportedIssue, setReportedIssue] = useState(
    booking.reportedIssue ?? "",
  );
  const [isFlagged, setIsFlagged] = useState(Boolean(booking.isFlagged));
  const [adminNote, setAdminNote] = useState(booking.adminNote ?? "");
  const [forceCancel, setForceCancel] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorText(null);

    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch(`${API_BASE}/bookings/${booking._id}/moderate`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders,
        },
        body: JSON.stringify({
          issueStatus,
          reportedIssue: reportedIssue.trim(),
          isFlagged,
          adminNote: adminNote.trim(),
          forceCancel,
        }),
      });

      const json = await res.json();

      if (!res.ok) {
        setErrorText(json?.message || "Could not update booking review.");
        return;
      }

      await onSaved();
    } catch {
      setErrorText("Network error while saving moderation update.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pt-2 text-sm">
      {errorText && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
          {errorText}
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="mod-issue-status" className="text-[#302821]">
          Reported Issue Status
        </Label>
        <Select
          value={issueStatus}
          onValueChange={(nextValue) => {
            if (
              nextValue === "NONE" ||
              nextValue === "OPEN" ||
              nextValue === "RESOLVED"
            ) {
              setIssueStatus(nextValue);
            }
          }}
        >
          <SelectTrigger
            id="mod-issue-status"
            aria-label="Reported Issue Status"
            className="h-10! w-full cursor-pointer justify-between rounded-xl border-[#E9DFD1] bg-white px-3.5 text-sm font-medium text-[#302821] shadow-none transition-colors hover:border-[#D5C3AC] focus-visible:border-[#B77945] focus-visible:ring-[#B77945]/20"
          >
            <SelectValue className="truncate font-medium text-[#302821]">
              {ISSUE_STATUS_OPTIONS.find((opt) => opt.value === issueStatus)
                ?.label ?? issueStatus}
            </SelectValue>
          </SelectTrigger>

          <SelectContent
            side="bottom"
            align="start"
            sideOffset={6}
            alignItemWithTrigger={false}
            className="min-w-[var(--anchor-width)] rounded-xl border-[#E9DFD1] bg-[#FFFCF7] p-1.5 shadow-[0_12px_32px_rgba(48,40,33,0.12)]"
          >
            {ISSUE_STATUS_OPTIONS.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
                className="cursor-pointer rounded-lg py-2 text-sm text-[#302821] focus:bg-[#F5EBDD] focus:text-[#302821] data-[highlighted]:bg-[#F5EBDD]! data-[highlighted]:text-[#302821]! data-[selected]:font-semibold data-[selected]:text-[#8F5A2C] data-[state=checked]:font-semibold data-[state=checked]:text-[#8F5A2C]"
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="mod-issue-text" className="text-[#302821]">
          Reported Issue Summary
        </Label>
        <Textarea
          id="mod-issue-text"
          rows={2}
          value={reportedIssue}
          onChange={(e) => setReportedIssue(e.target.value)}
          placeholder="Log or edit customer/manager dispute details..."
          className="border-[#D5C3AC] bg-white text-[#302821]"
        />
      </div>

      <div className="space-y-2 rounded-xl border border-[#EFE8DB] bg-[#F5EBDD]/40 p-3.5">
        <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-[#302821]">
          <input
            type="checkbox"
            checked={isFlagged}
            onChange={(e) => setIsFlagged(e.target.checked)}
            className="h-4 w-4 accent-[#B5472E]"
          />
          Flag as inappropriate or fraudulent booking activity
        </label>

        {booking.status !== "CANCELLED" && (
          <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-red-700">
            <input
              type="checkbox"
              checked={forceCancel}
              onChange={(e) => setForceCancel(e.target.checked)}
              className="h-4 w-4 accent-red-600"
            />
            Cancel this booking immediately
          </label>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="mod-admin-note" className="text-[#302821]">
          Admin Resolution Note
        </Label>
        <Textarea
          id="mod-admin-note"
          rows={2}
          value={adminNote}
          onChange={(e) => setAdminNote(e.target.value)}
          placeholder="Document action taken or resolution outcome..."
          className="border-[#D5C3AC] bg-white text-[#302821]"
        />
      </div>

      <div className="flex justify-end gap-2 border-t border-[#EFE8DB] pt-3">
        <Button
          type="button"
          variant="outline"
          disabled={isSaving}
          onClick={onClose}
          className="border-[#D5C3AC] text-[#302821]"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isSaving}
          className="bg-[#B77945] text-white hover:bg-[#98663A]"
        >
          {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
          Save Review
        </Button>
      </div>
    </form>
  );
}

interface BookingModerationDialogProps {
  booking: ModeratableBooking | null;
  onClose: () => void;
  onSaved: () => Promise<void>;
}

export default function BookingModerationDialog({
  booking,
  onClose,
  onSaved,
}: BookingModerationDialogProps) {
  return (
    <Dialog
      open={Boolean(booking)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto border-[#E9DFD1] bg-[#FFFCF7] sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-[#B5472E]" />
            <DialogTitle className="font-serif text-xl font-bold text-[#302821]">
              Review Booking Issue / Flag
            </DialogTitle>
          </div>
          <DialogDescription className="text-xs text-[#6F655B]">
            {booking?.packageName} · Customer: {booking?.customerName}
          </DialogDescription>
        </DialogHeader>

        {booking && (
          <ModerationForm
            key={booking._id}
            booking={booking}
            onClose={onClose}
            onSaved={onSaved}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
