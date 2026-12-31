"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { getAuthHeaders, useSession } from "@/lib/auth-client";
import { API_BASE } from "@/components/dashboard/manager/bookings/booking.constants";

type SavedReview = {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
};

export default function BookingReviewCard({
  bookingId,
}: {
  bookingId: string;
}) {
  const { data: session } = useSession();
  const [savedReview, setSavedReview] = useState<SavedReview | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadExisting = async () => {
      try {
        const authHeaders = await getAuthHeaders();
        const res = await fetch(`${API_BASE}/reviews/booking/${bookingId}`, {
          headers: { ...authHeaders },
          cache: "no-store",
        });
        const json = await res.json();
        if (active && res.ok && json?.data) {
          setSavedReview(json.data);
        }
      } catch {
        // Ignore lookup error and allow submitting
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void loadExisting();
    return () => {
      active = false;
    };
  }, [bookingId]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorText(null);

    if (comment.trim().length < 5) {
      setErrorText("Please write at least 5 characters for your review.");
      return;
    }

    setIsSubmitting(true);
    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch(`${API_BASE}/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders,
        },
        body: JSON.stringify({
          bookingId,
          customerName: session?.user?.name || "Customer",
          customerImage: session?.user?.image || null,
          rating,
          comment: comment.trim(),
        }),
      });
      const json = await res.json();

      if (!res.ok) {
        setErrorText(json?.message || "Could not submit your review.");
        return;
      }

      setSavedReview(json.data);
      setComment("");
    } catch {
      setErrorText("Network error while submitting your review.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="h-32 animate-pulse rounded-2xl border border-[#E9DFD1] bg-[#EFE8DB]/60" />
    );
  }

  if (savedReview) {
    return (
      <section className="rounded-2xl border border-emerald-200 bg-[#E8F0E5]/55 p-5">
        <p className="inline-flex items-center gap-1.5 font-serif text-base font-bold text-[#302821]">
          <CheckCircle2 className="h-4 w-4 text-[#557A48]" />
          Your Review
        </p>

        <div className="mt-2 flex items-center gap-0.5 text-[#B77945]">
          {Array.from({ length: 5 }).map((_, idx) => (
            <Star
              key={idx}
              size={15}
              className={
                idx < savedReview.rating ? "fill-[#B77945]" : "opacity-30"
              }
            />
          ))}
        </div>
        <p className="mt-2 text-sm leading-relaxed text-[#44382E]">
          &ldquo;{savedReview.comment}&rdquo;
        </p>
      </section>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] p-5"
    >
      <div>
        <h2 className="font-serif text-lg font-bold text-[#302821]">
          Rate Your Catering Experience
        </h2>
        <p className="mt-0.5 text-xs text-[#6F655B]">
          Share feedback from your completed event—published reviews appear on
          the Dawat homepage.
        </p>
      </div>

      {errorText && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
          {errorText}
        </div>
      )}

      <div className="flex items-center gap-1.5">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setRating(value)}
            aria-label={`Rate ${value} out of 5`}
            className="cursor-pointer rounded-lg p-1 text-[#B77945] transition hover:bg-[#F5EBDD]"
          >
            <Star
              size={22}
              className={value <= rating ? "fill-[#B77945]" : "opacity-35"}
            />
          </button>
        ))}
        <span className="ml-2 text-xs font-semibold text-[#6F655B]">
          {rating} / 5
        </span>
      </div>

      <Textarea
        rows={3}
        required
        maxLength={600}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="How were the dishes, presentation, and on-time service?"
        className="rounded-xl border-[#D5C3AC] bg-white text-sm text-[#302821]"
      />

      <div className="flex justify-start">
        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-10 rounded-xl cursor-pointer bg-[#B77945] px-5 text-xs font-semibold text-white hover:bg-[#98663A]"
        >
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Submit Review
        </Button>
      </div>
    </form>
  );
}
