"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { API_BASE } from "@/components/dashboard/manager/bookings/booking.constants";
import { getAuthHeaders } from "@/lib/auth-client";

export default function PaymentSuccessPage() {
  const [status, setStatus] = useState<"loading" | "paid" | "error">("loading");
  const [message, setMessage] = useState("Verifying your Stripe payment...");
  const [transactionId, setTransactionId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const verifyPayment = async () => {
      const params = new URLSearchParams(window.location.search);
      const sessionId = params.get("session_id");

      if (!sessionId) {
        if (active) {
          setStatus("error");
          setMessage("Missing Stripe session ID.");
        }
        return;
      }

      try {
        const authHeaders = await getAuthHeaders();
        const res = await fetch(`${API_BASE}/transactions/verify`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...authHeaders,
          },
          body: JSON.stringify({ sessionId }),
        });

        const json = await res.json();

        if (!active) return;

        if (res.ok) {
          setTransactionId(json?.data?.transactionId ?? null);
          setStatus("paid");
          setMessage("Your catering payment has been verified.");
        } else {
          setStatus("error");
          setMessage(json?.message || "Could not verify payment status.");
        }
      } catch {
        if (active) {
          setStatus("error");
          setMessage("Network error while verifying payment.");
        }
      }
    };

    void verifyPayment();

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] p-8 text-center">
      {status === "loading" && (
        <Loader2 className="mx-auto h-10 w-10 animate-spin text-[#B77945]" />
      )}
      {status === "paid" && (
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
      )}
      {status === "error" && (
        <XCircle className="mx-auto h-10 w-10 text-red-600" />
      )}

      <h1 className="mt-4 font-serif text-2xl font-bold text-[#302821]">
        {status === "loading"
          ? "Confirming Payment"
          : status === "paid"
            ? "Payment Successful"
            : "Verification Issue"}
      </h1>
      <p className="mt-2 text-sm text-[#6F655B]">{message}</p>

      {transactionId && (
        <p className="mt-3 rounded-xl bg-[#F5EBDD]/70 px-3 py-2 font-mono text-xs text-[#302821]">
          Transaction ID: {transactionId}
        </p>
      )}

      <Link
        href="/dashboard/customer/bookings"
        className="mt-6 inline-flex h-10 items-center justify-center rounded-xl bg-[#B77945] px-5 text-sm font-semibold text-white transition hover:bg-[#98663A]"
      >
        Back to My Bookings
      </Link>
    </div>
  );
}
