"use client";

import { Eye, ReceiptText } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  TXN_BADGE_STYLE,
  type TransactionRecord,
} from "./TransactionDetailsDialog";

interface TransactionsTableProps {
  transactions: TransactionRecord[];
  isLoading: boolean;
  showBusinessColumn?: boolean;
  onSelectTransaction: (txn: TransactionRecord) => void;
}

export default function TransactionsTable({
  transactions,
  isLoading,
  showBusinessColumn = false,
  onSelectTransaction,
}: TransactionsTableProps) {
  return (
    <section className="overflow-hidden rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7]">
      <div className="flex items-center gap-2.5 border-b border-[#EFE8DB] bg-[#F5EBDD]/60 px-5 py-4">
        <ReceiptText className="h-5 w-5 text-[#B77945]" />
        <div>
          <h2 className="font-serif text-lg font-bold text-[#302821]">
            Transaction Records
          </h2>
          <p className="text-xs text-[#6F655B]">
            All Stripe payment attempts and verified transactions.
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3 p-5">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-14 animate-pulse rounded-xl bg-[#EFE8DB]"
            />
          ))}
        </div>
      ) : transactions.length === 0 ? (
        <p className="px-5 py-12 text-center text-sm text-[#6F655B]">
          No transaction records yet.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#EFE8DB] bg-[#F5EBDD]/60 text-xs uppercase tracking-wider text-[#6F655B]">
                <th className="px-5 py-3 font-semibold">Transaction ID</th>
                <th className="px-5 py-3 font-semibold">Package</th>
                <th className="px-5 py-3 font-semibold">Customer</th>
                {showBusinessColumn && (
                  <th className="px-5 py-3 font-semibold">Business</th>
                )}
                <th className="px-5 py-3 font-semibold">Amount</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Date</th>
                <th className="px-5 py-3 text-right font-semibold">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE8DB]">
              {transactions.map((txn) => {
                const dateSource = txn.paidAt || txn.createdAt;
                return (
                  <tr
                    key={txn._id}
                    className="transition hover:bg-[#F5EBDD]/30"
                  >
                    <td className="px-5 py-3.5 font-mono text-xs font-medium text-[#302821]">
                      {txn.transactionId}
                    </td>
                    <td className="px-5 py-3.5 text-[#302821]">
                      {txn.packageName}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#6F655B]">
                      {txn.customerName}
                    </td>
                    {showBusinessColumn && (
                      <td className="px-5 py-3.5 text-xs text-[#6F655B]">
                        {txn.businessName || "—"}
                      </td>
                    )}
                    <td className="px-5 py-3.5 font-semibold text-[#8F5A2C]">
                      ৳{txn.amount.toLocaleString("en-US")}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${TXN_BADGE_STYLE[txn.status]}`}
                      >
                        {txn.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#6F655B]">
                      {dateSource
                        ? new Date(dateSource).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })
                        : "—"}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => onSelectTransaction(txn)}
                        className="border-[#D5C3AC] text-xs text-[#302821] hover:bg-[#EFE8DB]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
