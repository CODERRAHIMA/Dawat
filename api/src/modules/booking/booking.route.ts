// booking.route.ts
import { Router } from "express";
import { bookingController } from "./booking.controller.js";

const router = Router();

router.post("/", bookingController.createBooking);
router.get("/manager/:managerId", bookingController.getManagerBookings);
router.get("/customer/:customerId", bookingController.getCustomerBookings);
router.patch("/:id/status", bookingController.updateBookingStatus);
router.patch("/:id/cancel", bookingController.cancelBooking);

export const BookingRoutes = router;