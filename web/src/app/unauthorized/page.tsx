import Link from "next/link";
import { ArrowLeft, LayoutDashboard, ShieldAlert } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <section className="flex min-h-[100vh] w-full items-center justify-center bg-[#FFFCF7] px-4 py-16">
      <div className="w-full max-w-lg rounded-3xl border border-[#E9DFD1] bg-white p-8 text-center shadow-[0_12px_40px_rgba(48,40,33,0.06)] sm:p-10">
        <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-red-50 text-[#B5472E] ring-1 ring-red-200/70">
          <ShieldAlert size={30} />
        </div>

        <p className="mt-5 text-xs font-semibold tracking-[0.2em] text-[#B5472E] uppercase">
          Access Restricted · 403
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-[#302821] sm:text-4xl">
          Unauthorized Access
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#6F655B]">
          Your current account role does not have permission to open this page.
          Return to your assigned dashboard or go back to the homepage.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/dashboard"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#B77945] px-5 text-sm font-semibold text-white transition hover:bg-[#98663A]"
          >
            <LayoutDashboard size={16} />
            Go to My Dashboard
          </Link>

          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#D5C3AC] bg-[#FFFCF7] px-5 text-sm font-semibold text-[#302821] transition hover:bg-[#F5EBDD]"
          >
            <ArrowLeft size={16} />
            Back to Home
          </Link>
        </div>
      </div>
    </section>
  );
}
