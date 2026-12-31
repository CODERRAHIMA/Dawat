import mongoose from "mongoose";
import Review from "./review.model.js";
import Booking from "../booking/booking.model.js";

export interface CreateReviewPayload {
  bookingId: string;
  customerId: string;
  customerName: string;
  customerImage?: string | null;
  rating: number;
  comment: string;
}

const getPublicReviews = async (limit = 6) => {
  const safeLimit = Math.min(24, Math.max(1, Number(limit) || 6));
  return await Review.find({})
    .select(
      "packageName customerName customerImage rating comment createdAt",
    )
    .sort({ createdAt: -1 })
    .limit(safeLimit)
    .lean();
};

const getReviewByBookingId = async (bookingId: string, customerId: string) => {
  if (!mongoose.Types.ObjectId.isValid(bookingId)) {
    throw Object.assign(new Error("Invalid booking ID."), { statusCode: 400 });
  }

  return await Review.findOne({ bookingId, customerId }).lean();
};

const createReview = async (payload: CreateReviewPayload) => {
  const { bookingId, customerId } = payload;

  if (!mongoose.Types.ObjectId.isValid(bookingId)) {
    throw Object.assign(new Error("Invalid booking ID."), { statusCode: 400 });
  }

  const rating = Number(payload.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw Object.assign(new Error("Rating must be between 1 and 5."), {
      statusCode: 400,
    });
  }

  const comment = String(payload.comment ?? "").trim();
  if (comment.length < 5) {
    throw Object.assign(
      new Error("Please write at least 5 characters for your review."),
      { statusCode: 400 },
    );
  }

  const booking = await Booking.findById(bookingId).lean<{
    _id: mongoose.Types.ObjectId;
    packageId: mongoose.Types.ObjectId;
    packageName: string;
    customerId: string;
    customerName: string;
    status: string;
  }>();

  if (!booking) {
    throw Object.assign(new Error("Booking not found."), { statusCode: 404 });
  }

  if (String(booking.customerId) !== String(customerId)) {
    throw Object.assign(
      new Error("Forbidden: you can only review your own booking."),
      { statusCode: 403 },
    );
  }

  if (booking.status !== "COMPLETED") {
    throw Object.assign(
      new Error("You can review a booking only after the event is completed."),
      { statusCode: 400 },
    );
  }

  const existing = await Review.findOne({ bookingId }).lean();
  if (existing) {
    throw Object.assign(
      new Error("You have already submitted a review for this booking."),
      { statusCode: 409 },
    );
  }

  return await Review.create({
    bookingId: booking._id,
    packageId: booking.packageId,
    packageName: booking.packageName,
    customerId,
    customerName: payload.customerName.trim() || booking.customerName,
    customerImage: payload.customerImage?.trim() || null,
    rating,
    comment,
  });
};

export const reviewService = {
  getPublicReviews,
  getReviewByBookingId,
  createReview,
};
