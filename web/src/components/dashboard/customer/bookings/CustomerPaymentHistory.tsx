"use client";

import { ReceiptText } from "lucide-react";
import {
  TXN_BADGE,
  type CustomerTransaction,
} from "./customer-booking.constants";

export default function CustomerPaymentHistory({
  transactions,
}: {
  transactions: CustomerTransaction[];
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7]">
      <div className="flex items-center gap-2.5 border-b border-[#EFE8DB] px-5 py-4">
        <ReceiptText className="h-5 w-5 text-[#B77945]" />
        <div>
          <h2 className="font-serif text-lg font-bold text-[#302821]">
            Payment History
          </h2>
          <p className="text-xs text-[#6F655B]">
            Transactions recorded for your completed catering events.
          </p>
        </div>
      </div>

      {transactions.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-[#6F655B]">
          No payment transactions yet.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#EFE8DB] bg-[#F5EBDD]/60 text-xs uppercase tracking-wider text-[#6F655B]">
                <th className="px-5 py-3 font-semibold">Transaction ID</th>
                <th className="px-5 py-3 font-semibold">Package</th>
                <th className="px-5 py-3 font-semibold">Amount</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Date</th>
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
                    <td className="px-5 py-3.5 font-semibold text-[#8F5A2C]">
                      ৳{txn.amount.toLocaleString("en-US")}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${TXN_BADGE[txn.status]}`}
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
