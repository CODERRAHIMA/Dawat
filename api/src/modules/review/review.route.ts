import { Router, type Request, type Response } from "express";
import { requireRole, verifyJWT } from "../../middlewares/auth.middleware.js";
import { reviewService } from "./review.service.js";

const router = Router();

// Public homepage testimonials
router.get("/", async (req: Request, res: Response) => {
  try {
    const data = await reviewService.getPublicReviews(
      Number(req.query.limit) || 6,
    );
    res.status(200).json({ success: true, data });
  } catch {
    res.status(500).json({
      success: false,
      message: "Failed to load reviews.",
    });
  }
});

// Customer: check existing review for a booking
router.get(
  "/booking/:bookingId",
  verifyJWT,
  requireRole("CUSTOMER", "ADMIN"),
  async (req: Request, res: Response) => {
    try {
      const data = await reviewService.getReviewByBookingId(
        String(req.params.bookingId),
        req.user!.id,
      );
      res.status(200).json({ success: true, data });
    } catch (err) {
      const statusCode =
        typeof err === "object" &&
        err !== null &&
        "statusCode" in err &&
        typeof (err as { statusCode?: unknown }).statusCode === "number"
          ? (err as { statusCode: number }).statusCode
          : 500;
      const message =
        err instanceof Error ? err.message : "Failed to load booking review.";
      res.status(statusCode).json({ success: false, message });
    }
  },
);

// Customer: submit review for a completed booking
router.post(
  "/",
  verifyJWT,
  requireRole("CUSTOMER"),
  async (req: Request, res: Response) => {
    try {
      const data = await reviewService.createReview({
        bookingId: String(req.body?.bookingId ?? ""),
        customerId: req.user!.id,
        customerName: String(req.body?.customerName ?? "Customer"),
        customerImage:
          typeof req.body?.customerImage === "string"
            ? req.body.customerImage
            : null,
        rating: Number(req.body?.rating),
        comment: String(req.body?.comment ?? ""),
      });
      res.status(201).json({ success: true, data });
    } catch (err) {
      const statusCode =
        typeof err === "object" &&
        err !== null &&
        "statusCode" in err &&
        typeof (err as { statusCode?: unknown }).statusCode === "number"
          ? (err as { statusCode: number }).statusCode
          : 500;
      const message =
        err instanceof Error ? err.message : "Failed to submit review.";
      res.status(statusCode).json({ success: false, message });
    }
  },
);

export const ReviewRoutes = router;
