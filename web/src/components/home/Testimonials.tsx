import Link from "next/link";
import { ArrowRight, Quote } from "lucide-react";
import TestimonialsCarousel, {
  PublicReview,
} from "../utils/TestimonialsCarousel";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
  "http://localhost:8080/api/v1";

async function getLatestReviews(): Promise<PublicReview[]> {
  try {
    const res = await fetch(`${API_BASE}/reviews?limit=12`, {
      cache: "no-store",
    });
    if (!res.ok) return [];
    const json = await res.json();
    return Array.isArray(json?.data) ? json.data : [];
  } catch {
    return [];
  }
}

export default async function Testimonials() {
  const reviews = await getLatestReviews();

  return (
    <section
      aria-label="Client testimonials"
      className="w-full border-t border-[#E9DFD1] bg-[#F5EBDD]/40 px-4 py-16 sm:px-6 lg:py-20"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-[#302821] sm:text-5xl">
            Client Testimonials
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#6F655B]">
            Verified feedback submitted by customers after their completed
            catering events.
          </p>
        </div>

        <div className="mt-8 flex justify-end">
          <Link
            href="/contact"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#B77945] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#98663A]"
          >
            Become a Catering Partner
            <ArrowRight size={16} />
          </Link>
        </div>

        {reviews.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] px-6 py-12 text-center">
            <Quote className="mx-auto h-7 w-7 text-[#B77945]/70" />
            <p className="mt-3 font-serif text-lg font-bold text-[#302821]">
              Guest reviews will appear here
            </p>
            <p className="mt-1 text-xs text-[#6F655B]">
              Once a customer completes an event and shares a review, it shows
              up here automatically.
            </p>
          </div>
        ) : (
          <TestimonialsCarousel reviews={reviews} />
        )}
      </div>
    </section>
  );
}
