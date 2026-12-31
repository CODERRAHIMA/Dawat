import { Router } from "express";
import { bookingController } from "./booking.controller.js";
import { requireRole, verifyJWT } from "../../middlewares/auth.middleware.js";

const router = Router();

router.use(verifyJWT);

router.post("/", requireRole("CUSTOMER"), bookingController.createBooking);
router.get("/admin/all", requireRole("ADMIN"), bookingController.getAllBookingsForAdmin);
router.get(
  "/manager/:managerId",
  requireRole("MANAGER", "ADMIN"),
  bookingController.getManagerBookings
);
router.get(
  "/customer/:customerId",
  requireRole("CUSTOMER", "ADMIN"),
  bookingController.getCustomerBookings
);
router.patch(
  "/:id/status",
  requireRole("MANAGER", "ADMIN"),
  bookingController.updateBookingStatus
);
router.patch(
  "/:id/cancel",
  requireRole("CUSTOMER"),
  bookingController.cancelBooking
);
router.patch(
  "/:id/moderate",
  requireRole("ADMIN"),
  bookingController.moderateBookingByAdmin
);

export const BookingRoutes = router;
