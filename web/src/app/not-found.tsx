import Link from "next/link";
import { ArrowLeft, Compass, UtensilsCrossed } from "lucide-react";

export default function NotFound() {
  return (
    <section className="flex min-h-[100vh] w-full items-center justify-center bg-[#FFFCF7] px-4 py-16">
      <div className="w-full max-w-lg rounded-3xl border border-[#E9DFD1] bg-white p-8 text-center shadow-[0_12px_40px_rgba(48,40,33,0.06)] sm:p-10">
        <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-[#F5EBDD] text-[#B77945]">
          <Compass size={30} />
        </div>

        <p className="mt-5 text-xs font-semibold tracking-[0.2em] text-[#8F5A2C] uppercase">
          Error 404
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-[#302821] sm:text-4xl">
          Page Not Found
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#6F655B]">
          The page or catering package you are looking for may have been moved,
          removed, or the link might be incorrect.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#B77945] px-5 text-sm font-semibold text-white transition hover:bg-[#98663A]"
          >
            <ArrowLeft size={16} />
            Back to Home
          </Link>

          <Link
            href="/packages"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#D5C3AC] bg-[#FFFCF7] px-5 text-sm font-semibold text-[#302821] transition hover:bg-[#F5EBDD]"
          >
            <UtensilsCrossed size={16} />
            Browse Packages
          </Link>
        </div>
      </div>
    </section>
  );
}
