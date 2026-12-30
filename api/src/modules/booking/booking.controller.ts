import type { Request, Response } from "express";
import { bookingService } from "./booking.service.js";
import type { BookingStatus } from "./booking.model.js";

function getErrorMeta(err: unknown) {
  const statusCode =
    typeof err === "object" &&
    err !== null &&
    "statusCode" in err &&
    typeof (err as { statusCode?: unknown }).statusCode === "number"
      ? (err as { statusCode: number }).statusCode
      : 500;
  const message =
    err instanceof Error ? err.message : "Unexpected booking error.";
  return { statusCode, message };
}

const createBooking = async (req: Request, res: Response) => {
  try {
    const body = req.body ?? {};
    if (
      !body.packageId ||
      !body.customerId ||
      !body.customerName?.trim() ||
      !body.customerEmail?.trim() ||
      !body.customerPhone?.trim() ||
      !body.eventDate ||
      !body.eventLocation?.trim() ||
      !body.guestCount
    ) {
      return res.status(400).json({
        success: false,
        message: "All required booking fields must be provided.",
      });
    }

    const result = await bookingService.createBooking(body);
    res.status(201).json({ success: true, data: result });
  } catch (err) {
    const { statusCode, message } = getErrorMeta(err);
    res.status(statusCode).json({ success: false, message });
  }
};

const getManagerBookings = async (req: Request, res: Response) => {
  try {
    const status =
      typeof req.query.status === "string" ? req.query.status : undefined;
    const result = await bookingService.getBookingsByManager(
      String(req.params.managerId),
      status
    );
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    const { statusCode, message } = getErrorMeta(err);
    res.status(statusCode).json({ success: false, message });
  }
};

const getCustomerBookings = async (req: Request, res: Response) => {
  try {
    const result = await bookingService.getBookingsByCustomer(
      String(req.params.customerId)
    );
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    const { statusCode, message } = getErrorMeta(err);
    res.status(statusCode).json({ success: false, message });
  }
};

const getAllBookingsForAdmin = async (_req: Request, res: Response) => {
  try {
    const result = await bookingService.getAllBookingsForAdmin();
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    const { statusCode, message } = getErrorMeta(err);
    res.status(statusCode).json({ success: false, message });
  }
};

const updateBookingStatus = async (req: Request, res: Response) => {
  try {
    const nextStatus = String(req.body?.status ?? "").trim() as BookingStatus;
    const result = await bookingService.updateBookingStatus(
      String(req.params.id),
      nextStatus
    );
    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Booking not found.",
      });
    }
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    const { statusCode, message } = getErrorMeta(err);
    res.status(statusCode).json({ success: false, message });
  }
};

const cancelBooking = async (req: Request, res: Response) => {
  try {
    const customerId = String(req.body?.customerId ?? "").trim();
    const result = await bookingService.cancelPendingBooking(
      String(req.params.id),
      customerId
    );
    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Booking not found.",
      });
    }
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    const { statusCode, message } = getErrorMeta(err);
    res.status(statusCode).json({ success: false, message });
  }
};

const moderateBookingByAdmin = async (req: Request, res: Response) => {
  try {
    const result = await bookingService.moderateBookingByAdmin(
      String(req.params.id),
      req.body ?? {}
    );
    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Booking not found.",
      });
    }
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    const { statusCode, message } = getErrorMeta(err);
    res.status(statusCode).json({ success: false, message });
  }
};

export const bookingController = {
  createBooking,
  getManagerBookings,
  getCustomerBookings,
  getAllBookingsForAdmin,
  updateBookingStatus,
  cancelBooking,
  moderateBookingByAdmin,
};
