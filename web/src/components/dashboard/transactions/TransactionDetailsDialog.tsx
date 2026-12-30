"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export type TransactionStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";

export interface TransactionRecord {
  _id: string;
  transactionId: string;
  bookingId: string;
  packageName: string;
  customerName: string;
  customerEmail: string;
  amount: number;
  currency?: string;
  status: TransactionStatus;
  stripeSessionId?: string | null;
  stripePaymentIntentId?: string | null;
  paidAt?: string | null;
  createdAt?: string;
  businessName?: string;
}

export const TXN_BADGE_STYLE: Record<TransactionStatus, string> = {
  PENDING: "bg-[#FDF0DD] text-[#B77945]",
  PAID: "bg-emerald-100 text-emerald-800",
  FAILED: "bg-red-100 text-red-700",
  REFUNDED: "bg-[#EEEAE5] text-[#6F655B]",
};

interface TransactionDetailsDialogProps {
  transaction: TransactionRecord | null;
  onClose: () => void;
}

export default function TransactionDetailsDialog({
  transaction,
  onClose,
}: TransactionDetailsDialogProps) {
  const dateSource = transaction?.paidAt || transaction?.createdAt;

  return (
    <Dialog
      open={Boolean(transaction)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="border-[#E9DFD1] bg-[#FFFCF7] sm:max-w-lg">
        {transaction && (
          <>
            <DialogHeader>
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${TXN_BADGE_STYLE[transaction.status]}`}
                >
                  {transaction.status}
                </span>
              </div>
              <DialogTitle className="pt-1 font-serif text-xl font-bold text-[#302821]">
                Transaction Details
              </DialogTitle>
              <DialogDescription className="font-mono text-xs text-[#6F655B]">
                {transaction.transactionId}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3 pt-2 text-xs text-[#6F655B]">
              <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#EFE8DB] bg-white p-4">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#81776D]">
                    Package
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#302821]">
                    {transaction.packageName}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#81776D]">
                    Amount
                  </p>
                  <p className="mt-0.5 font-serif text-base font-bold text-[#8F5A2C]">
                    ৳{transaction.amount.toLocaleString("en-US")}{" "}
                    {transaction.currency ?? "BDT"}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#81776D]">
                    Customer
                  </p>
                  <p className="mt-0.5 font-medium text-[#302821]">
                    {transaction.customerName}
                  </p>
                  <p className="truncate">{transaction.customerEmail}</p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#81776D]">
                    Date
                  </p>
                  <p className="mt-0.5 font-medium text-[#302821]">
                    {dateSource
                      ? new Date(dateSource).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })
                      : "—"}
                  </p>
                </div>
              </div>

              {transaction.businessName && (
                <div className="rounded-xl border border-[#EFE8DB] bg-white px-4 py-3">
                  <span className="text-[#81776D]">Catering Business: </span>
                  <span className="font-semibold text-[#302821]">
                    {transaction.businessName}
                  </span>
                </div>
              )}

              <div className="space-y-1 rounded-xl border border-[#EFE8DB] bg-white px-4 py-3 font-mono text-[11px]">
                <p className="truncate">
                  <span className="text-[#81776D]">Booking ID: </span>
                  {transaction.bookingId}
                </p>
                {transaction.stripeSessionId && (
                  <p className="truncate">
                    <span className="text-[#81776D]">Stripe Session: </span>
                    {transaction.stripeSessionId}
                  </p>
                )}
                {transaction.stripePaymentIntentId && (
                  <p className="truncate">
                    <span className="text-[#81776D]">Payment Intent: </span>
                    {transaction.stripePaymentIntentId}
                  </p>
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
