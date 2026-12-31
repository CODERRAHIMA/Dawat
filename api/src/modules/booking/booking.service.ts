import mongoose from "mongoose";
import Booking, { type BookingStatus } from "./booking.model.js";
import Package from "../package/package.model.js";
import Business from "../business/business.model.js";

const NEXT_EVENT_STATUS: Record<string, BookingStatus[]> = {
  PENDING: ["CONFIRMED", "REJECTED"],
  CONFIRMED: ["PREPARATION"],
  PREPARATION: ["IN_PROGRESS"],
  IN_PROGRESS: ["COMPLETED"],
};

export interface CreateBookingPayload {
  packageId: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  eventDate: string;
  eventLocation: string;
  guestCount: number;
  specialNotes?: string;
}

export interface AdminModerateBookingPayload {
  issueStatus?: "NONE" | "OPEN" | "RESOLVED";
  reportedIssue?: string;
  isFlagged?: boolean;
  adminNote?: string;
  forceCancel?: boolean;
}

const createBooking = async (payload: CreateBookingPayload) => {
  const db = mongoose.connection.db;
  if (db) {
    const customerId = String(payload.customerId ?? "").trim();
    const filter = mongoose.Types.ObjectId.isValid(customerId)
      ? {
          $or: [
            { _id: new mongoose.Types.ObjectId(customerId) },
            { _id: customerId },
          ],
        }
      : { _id: customerId };

    const account = await db
      .collection("user")
      .findOne(filter as never, { projection: { role: 1 } });

    if (!account) {
      throw Object.assign(new Error("User account not found."), {
        statusCode: 404,
      });
    }

    const role = String(account.role ?? "customer")
      .trim()
      .toLowerCase();

    if (role !== "customer") {
      throw Object.assign(
        new Error("Only customer accounts can book packages."),
        { statusCode: 403 }
      );
    }
  }

  if (!mongoose.Types.ObjectId.isValid(payload.packageId)) {
    throw Object.assign(new Error("Invalid package ID."), { statusCode: 400 });
  }

  const pkg = await Package.findById(payload.packageId).lean<{
    _id: mongoose.Types.ObjectId;
    name: string;
    category: string;
    pricePerPerson: number;
    minGuests: number;
    maxGuests?: number | null;
    businessId: mongoose.Types.ObjectId;
    status?: string;
    isActive?: boolean;
  }>();

  if (!pkg || pkg.isActive === false || pkg.status === "DRAFT") {
    throw Object.assign(new Error("Package is not available for booking."), {
      statusCode: 404,
    });
  }

  const guestCount = Number(payload.guestCount);
  if (!Number.isInteger(guestCount) || guestCount < pkg.minGuests) {
    throw Object.assign(
      new Error(`Guest count must be at least ${pkg.minGuests}.`),
      { statusCode: 400 }
    );
  }
  if (pkg.maxGuests && guestCount > pkg.maxGuests) {
    throw Object.assign(
      new Error(`Guest count cannot exceed ${pkg.maxGuests}.`),
      { statusCode: 400 }
    );
  }

  const business = await Business.findById(pkg.businessId).lean<{
    _id: mongoose.Types.ObjectId;
    managerId: string;
  }>();

  if (!business) {
    throw Object.assign(new Error("Catering business not found."), {
      statusCode: 404,
    });
  }

  const parsedDate = new Date(payload.eventDate);
  if (Number.isNaN(parsedDate.getTime())) {
    throw Object.assign(new Error("Invalid event date."), { statusCode: 400 });
  }

  const pricePerPerson = Number(pkg.pricePerPerson);
  const totalAmount = pricePerPerson * guestCount;

  return await Booking.create({
    packageId: pkg._id,
    packageName: pkg.name,
    category: pkg.category,
    businessId: business._id,
    managerId: business.managerId,
    customerId: payload.customerId,
    customerName: payload.customerName.trim(),
    customerEmail: payload.customerEmail.trim().toLowerCase(),
    customerPhone: payload.customerPhone.trim(),
    eventDate: parsedDate,
    eventLocation: payload.eventLocation.trim(),
    guestCount,
    pricePerPerson,
    totalAmount,
    specialNotes: (payload.specialNotes ?? "").trim(),
    status: "PENDING",
    paymentStatus: "UNPAID",
  });
};

const getBookingsByManager = async (managerId: string, status?: string) => {
  const filter: Record<string, unknown> = { managerId };
  if (status && status !== "ALL") {
    filter.status = status;
  }
  return await Booking.find(filter).sort({ createdAt: -1 }).lean();
};

const getBookingsByCustomer = async (customerId: string) => {
  return await Booking.find({ customerId }).sort({ createdAt: -1 }).lean();
};

const getAllBookingsForAdmin = async () => {
  return await Booking.find({})
    .populate("businessId", "businessName email address")
    .sort({ createdAt: -1 })
    .lean();
};

const updateBookingStatus = async (
  id: string,
  nextStatus: BookingStatus,
  actor: { id: string; role: "ADMIN" | "MANAGER" | "CUSTOMER" }
) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw Object.assign(new Error("Invalid booking ID."), { statusCode: 400 });
  }

  const booking = await Booking.findById(id);
  if (!booking) return null;

  if (actor.role !== "ADMIN" && String(booking.managerId) !== actor.id) {
    throw Object.assign(
      new Error("Forbidden: you can only update your own bookings."),
      { statusCode: 403 }
    );
  }

  const allowed = NEXT_EVENT_STATUS[booking.status] ?? [];
  if (!allowed.includes(nextStatus)) {
    throw Object.assign(
      new Error(
        `Cannot transition booking from ${booking.status} to ${nextStatus}.`
      ),
      { statusCode: 400 }
    );
  }

  booking.status = nextStatus;
  await booking.save();
  return booking.toObject();
};

const cancelPendingBooking = async (id: string, customerId: string) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw Object.assign(new Error("Invalid booking ID."), { statusCode: 400 });
  }

  const booking = await Booking.findOne({ _id: id, customerId });
  if (!booking) return null;

  if (booking.status !== "PENDING") {
    throw Object.assign(
      new Error("Only pending bookings can be cancelled."),
      { statusCode: 400 }
    );
  }

  booking.status = "CANCELLED";
  await booking.save();
  return booking.toObject();
};

const moderateBookingByAdmin = async (
  id: string,
  payload: AdminModerateBookingPayload
) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw Object.assign(new Error("Invalid booking ID."), { statusCode: 400 });
  }

  const booking = await Booking.findById(id);
  if (!booking) return null;

  if (payload.reportedIssue !== undefined) {
    booking.reportedIssue = String(payload.reportedIssue).trim();
  }
  if (
    payload.issueStatus &&
    ["NONE", "OPEN", "RESOLVED"].includes(payload.issueStatus)
  ) {
    booking.issueStatus = payload.issueStatus;
  }
  if (typeof payload.isFlagged === "boolean") {
    booking.isFlagged = payload.isFlagged;
  }
  if (payload.adminNote !== undefined) {
    booking.adminNote = String(payload.adminNote).trim();
  }
  if (payload.forceCancel) {
    booking.status = "CANCELLED";
  }

  await booking.save();
  return booking.toObject();
};

export const bookingService = {
  createBooking,
  getBookingsByManager,
  getBookingsByCustomer,
  getAllBookingsForAdmin,
  updateBookingStatus,
  cancelPendingBooking,
  moderateBookingByAdmin,
};
