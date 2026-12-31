import { bookingService } from "./booking.service.js";
function getErrorMeta(err) {
    const statusCode = typeof err === "object" &&
        err !== null &&
        "statusCode" in err &&
        typeof err.statusCode === "number"
        ? err.statusCode
        : 500;
    const message = err instanceof Error ? err.message : "Unexpected booking error.";
    return { statusCode, message };
}
const createBooking = async (req, res) => {
    try {
        const body = req.body ?? {};
        const customerId = req.user.id;
        if (!body.packageId ||
            !body.customerName?.trim() ||
            !body.customerEmail?.trim() ||
            !body.customerPhone?.trim() ||
            !body.eventDate ||
            !body.eventLocation?.trim() ||
            !body.guestCount) {
            return res.status(400).json({
                success: false,
                message: "All required booking fields must be provided.",
            });
        }
        const result = await bookingService.createBooking({
            ...body,
            customerId,
        });
        return res.status(201).json({ success: true, data: result });
    }
    catch (err) {
        const { statusCode, message } = getErrorMeta(err);
        return res.status(statusCode).json({ success: false, message });
    }
};
const getManagerBookings = async (req, res) => {
    try {
        const requestedManagerId = String(req.params.managerId);
        if (req.user.role !== "ADMIN" && requestedManagerId !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Forbidden: you can only view your own bookings.",
            });
        }
        const status = typeof req.query.status === "string" ? req.query.status : undefined;
        const result = await bookingService.getBookingsByManager(requestedManagerId, status);
        return res.status(200).json({ success: true, data: result });
    }
    catch (err) {
        const { statusCode, message } = getErrorMeta(err);
        return res.status(statusCode).json({ success: false, message });
    }
};
const getCustomerBookings = async (req, res) => {
    try {
        const requestedCustomerId = String(req.params.customerId);
        if (req.user.role !== "ADMIN" && requestedCustomerId !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Forbidden: you can only view your own bookings.",
            });
        }
        const result = await bookingService.getBookingsByCustomer(requestedCustomerId);
        return res.status(200).json({ success: true, data: result });
    }
    catch (err) {
        const { statusCode, message } = getErrorMeta(err);
        return res.status(statusCode).json({ success: false, message });
    }
};
const getAllBookingsForAdmin = async (_req, res) => {
    try {
        const result = await bookingService.getAllBookingsForAdmin();
        return res.status(200).json({ success: true, data: result });
    }
    catch (err) {
        const { statusCode, message } = getErrorMeta(err);
        return res.status(statusCode).json({ success: false, message });
    }
};
const updateBookingStatus = async (req, res) => {
    try {
        const nextStatus = String(req.body?.status ?? "").trim();
        const result = await bookingService.updateBookingStatus(String(req.params.id), nextStatus, req.user);
        if (!result) {
            return res.status(404).json({
                success: false,
                message: "Booking not found.",
            });
        }
        return res.status(200).json({ success: true, data: result });
    }
    catch (err) {
        const { statusCode, message } = getErrorMeta(err);
        return res.status(statusCode).json({ success: false, message });
    }
};
const cancelBooking = async (req, res) => {
    try {
        const result = await bookingService.cancelPendingBooking(String(req.params.id), req.user.id);
        if (!result) {
            return res.status(404).json({
                success: false,
                message: "Booking not found.",
            });
        }
        return res.status(200).json({ success: true, data: result });
    }
    catch (err) {
        const { statusCode, message } = getErrorMeta(err);
        return res.status(statusCode).json({ success: false, message });
    }
};
const moderateBookingByAdmin = async (req, res) => {
    try {
        const result = await bookingService.moderateBookingByAdmin(String(req.params.id), req.body ?? {});
        if (!result) {
            return res.status(404).json({
                success: false,
                message: "Booking not found.",
            });
        }
        return res.status(200).json({ success: true, data: result });
    }
    catch (err) {
        const { statusCode, message } = getErrorMeta(err);
        return res.status(statusCode).json({ success: false, message });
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
