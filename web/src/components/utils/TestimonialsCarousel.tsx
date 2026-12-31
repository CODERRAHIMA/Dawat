
"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

export type PublicReview = {
  _id: string;
  packageName: string;
  customerName: string;
  customerImage?: string | null;
  rating: number;
  comment: string;
  createdAt: string;
};

const VISIBLE_COUNT = 3;

export default function TestimonialsCarousel({
  reviews,
}: {
  reviews: PublicReview[];
}) {
  const reduceMotion = useReducedMotion();
  const [startIndex, setStartIndex] = useState(0);
  const maxStart = Math.max(0, reviews.length - VISIBLE_COUNT);
  const safeStart = Math.min(startIndex, maxStart);
  const canSlide = reviews.length > VISIBLE_COUNT;
  const visibleReviews = reviews.slice(safeStart, safeStart + VISIBLE_COUNT);

  const handlePrev = () => {
    setStartIndex((prev) => (prev <= 0 ? maxStart : prev - 1));
  };

  const handleNext = () => {
    setStartIndex((prev) => (prev >= maxStart ? 0 : prev + 1));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: reduceMotion ? 0 : 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: reduceMotion ? 0 : 0.55, ease: "easeOut" }}
      className="mt-10 space-y-6"
    >
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {visibleReviews.map((review) => {
          const safeRating = Math.min(5, Math.max(0, Math.round(review.rating)));

          return (
            <article
              key={review._id}
              className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-[#E9DFD1] bg-[#FFFCF7] p-7 text-[#302821] shadow-[0_8px_28px_rgba(48,40,33,0.05)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_40px_rgba(48,40,33,0.10)]"
            >
              <Quote
                aria-hidden="true"
                strokeWidth={1.25}
                className="pointer-events-none absolute -top-3 -right-3 size-28 rotate-6 text-[#B77945]/10"
              />

              <div className="relative flex items-center justify-between gap-2">
                <div
                  className="flex items-center gap-0.5"
                  role="img"
                  aria-label={`Rated ${safeRating} out of 5`}
                >
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      size={16}
                      aria-hidden="true"
                      className={
                        idx < safeRating
                          ? "fill-[#B77945] text-[#B77945]"
                          : "text-[#B77945]/25"
                      }
                    />
                  ))}
                </div>
              </div>

              <p className="relative mt-5 line-clamp-6 flex-1 text-[15px] leading-7 text-[#44382E]">
                &ldquo;{review.comment}&rdquo;
              </p>

              <div className="mt-6 flex items-center gap-3 border-t border-[#EFE8DB] pt-5">
                <div className="relative size-11 shrink-0 overflow-hidden rounded-full bg-[#F5EBDD] ring-2 ring-[#E9DFD1]">
                  <Image
                    src={review.customerImage || "/defaultProfile.jpg"}
                    alt={review.customerName}
                    fill
                    sizes="44px"
                    className="object-cover"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate font-serif text-sm font-bold text-[#302821]">
                    {review.customerName}
                  </p>
                  <p className="truncate text-xs text-[#8F5A2C]">
                    <span className="text-[13px] font-bold">Package: </span>
                    {review.packageName}
                  </p>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {canSlide && (
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous testimonials"
            className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-[#D5C3AC] bg-[#FFFCF7] text-[#302821] shadow-sm transition hover:border-[#B77945] hover:bg-[#B77945] hover:text-white"
          >
            <ChevronLeft size={18} />
          </button>

          <span className="text-xs font-medium text-[#6F655B] tabular-nums">
            {safeStart + 1}–{safeStart + visibleReviews.length} of{" "}
            {reviews.length}
          </span>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Next testimonials"
            className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-[#D5C3AC] bg-[#FFFCF7] text-[#302821] shadow-sm transition hover:border-[#B77945] hover:bg-[#B77945] hover:text-white"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </motion.div>
  );
}
