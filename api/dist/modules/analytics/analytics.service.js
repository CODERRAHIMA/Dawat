import mongoose from "mongoose";
import Booking from "../booking/booking.model.js";
import Package from "../package/package.model.js";
import Business from "../business/business.model.js";
import Transaction from "../transaction/transaction.model.js";
const getCustomerOverview = async (customerId) => {
    const [statusAgg, paidAgg, recentBookings] = await Promise.all([
        Booking.aggregate([
            { $match: { customerId } },
            { $group: { _id: "$status", count: { $sum: 1 } } },
        ]),
        Transaction.aggregate([
            { $match: { customerId, status: "PAID" } },
            {
                $group: {
                    _id: null,
                    totalPaid: { $sum: "$amount" },
                    paidCount: { $sum: 1 },
                },
            },
        ]),
        Booking.find({ customerId })
            .sort({ createdAt: -1 })
            .limit(5)
            .select("packageName category eventDate guestCount totalAmount status paymentStatus")
            .lean(),
    ]);
    const statusMap = Object.fromEntries(statusAgg.map((row) => [row._id, row.count]));
    const totalBookings = statusAgg.reduce((sum, row) => sum + row.count, 0);
    const confirmedBookings = (statusMap.CONFIRMED ?? 0) +
        (statusMap.PREPARATION ?? 0) +
        (statusMap.IN_PROGRESS ?? 0);
    return {
        summary: {
            totalBookings,
            pendingRequests: statusMap.PENDING ?? 0,
            confirmedBookings,
            completedEvents: statusMap.COMPLETED ?? 0,
            totalAmountPaid: paidAgg[0]?.totalPaid ?? 0,
        },
        statusDistribution: statusAgg.map((row) => ({
            status: row._id,
            count: row.count,
        })),
        recentBookings,
    };
};
const getManagerOverview = async (managerId) => {
    const business = await Business.findOne({ managerId })
        .select("_id businessName")
        .lean();
    const [totalPackages, statusAgg, paymentAgg, monthlyRevenue, popularPackages, awaitingBookings,] = await Promise.all([
        business ? Package.countDocuments({ businessId: business._id }) : 0,
        Booking.aggregate([
            { $match: { managerId } },
            { $group: { _id: "$status", count: { $sum: 1 } } },
        ]),
        Transaction.aggregate([
            { $match: { managerId, status: "PAID" } },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: "$amount" },
                    successfulTransactions: { $sum: 1 },
                },
            },
        ]),
        Transaction.aggregate([
            { $match: { managerId, status: "PAID" } },
            {
                $group: {
                    _id: {
                        year: { $year: { $ifNull: ["$paidAt", "$createdAt"] } },
                        month: { $month: { $ifNull: ["$paidAt", "$createdAt"] } },
                    },
                    revenue: { $sum: "$amount" },
                    count: { $sum: 1 },
                },
            },
            { $sort: { "_id.year": 1, "_id.month": 1 } },
            { $limit: 6 },
        ]),
        Booking.aggregate([
            { $match: { managerId, status: { $nin: ["REJECTED", "CANCELLED"] } } },
            {
                $group: {
                    _id: "$packageId",
                    packageName: { $first: "$packageName" },
                    bookings: { $sum: 1 },
                    guests: { $sum: "$guestCount" },
                    revenue: { $sum: "$totalAmount" },
                },
            },
            { $sort: { bookings: -1, revenue: -1 } },
            { $limit: 5 },
        ]),
        Booking.find({
            managerId,
            status: "COMPLETED",
            paymentStatus: "UNPAID",
        })
            .sort({ updatedAt: -1 })
            .limit(5)
            .select("packageName customerName eventDate guestCount totalAmount")
            .lean(),
    ]);
    const statusMap = Object.fromEntries(statusAgg.map((row) => [row._id, row.count]));
    const totalBookingRequests = statusAgg.reduce((sum, row) => sum + row.count, 0);
    const confirmedBookings = (statusMap.CONFIRMED ?? 0) +
        (statusMap.PREPARATION ?? 0) +
        (statusMap.IN_PROGRESS ?? 0);
    return {
        summary: {
            totalPackages,
            totalBookingRequests,
            confirmedBookings,
            completedEvents: statusMap.COMPLETED ?? 0,
            totalRevenue: paymentAgg[0]?.totalRevenue ?? 0,
            successfulTransactions: paymentAgg[0]?.successfulTransactions ?? 0,
            awaitingPaymentCount: awaitingBookings.length,
        },
        statusDistribution: statusAgg.map((row) => ({
            status: row._id,
            count: row.count,
        })),
        monthlyRevenue: monthlyRevenue.map((row) => ({
            month: `${row._id.year}-${String(row._id.month).padStart(2, "0")}`,
            revenue: row.revenue,
            count: row.count,
        })),
        popularPackages,
        awaitingBookings,
    };
};
const getAdminOverview = async () => {
    const db = mongoose.connection.db;
    const [roleAgg, totalPackages, bookingStatusAgg, revenueAgg, monthlyRevenue, managerStats, popularPackages, awaitingPaymentCount,] = await Promise.all([
        db
            ? db
                .collection("user")
                .aggregate([
                {
                    $group: {
                        _id: { $toLower: { $ifNull: ["$role", "customer"] } },
                        count: { $sum: 1 },
                    },
                },
            ])
                .toArray()
            : Promise.resolve([]),
        Package.countDocuments({}),
        Booking.aggregate([
            { $group: { _id: "$status", count: { $sum: 1 } } },
        ]),
        Transaction.aggregate([
            { $match: { status: "PAID" } },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: "$amount" },
                    successfulTransactions: { $sum: 1 },
                },
            },
        ]),
        Transaction.aggregate([
            { $match: { status: "PAID" } },
            {
                $group: {
                    _id: {
                        year: { $year: { $ifNull: ["$paidAt", "$createdAt"] } },
                        month: { $month: { $ifNull: ["$paidAt", "$createdAt"] } },
                    },
                    revenue: { $sum: "$amount" },
                    count: { $sum: 1 },
                },
            },
            { $sort: { "_id.year": 1, "_id.month": 1 } },
            { $limit: 6 },
        ]),
        Booking.aggregate([
            {
                $group: {
                    _id: "$businessId",
                    totalBookings: { $sum: 1 },
                    completedBookings: {
                        $sum: { $cond: [{ $eq: ["$status", "COMPLETED"] }, 1, 0] },
                    },
                    bookedValue: { $sum: "$totalAmount" },
                },
            },
            {
                $lookup: {
                    from: "businesses",
                    localField: "_id",
                    foreignField: "_id",
                    as: "business",
                },
            },
            {
                $project: {
                    _id: 0,
                    businessName: {
                        $ifNull: [{ $arrayElemAt: ["$business.businessName", 0] }, "Unknown"],
                    },
                    totalBookings: 1,
                    completedBookings: 1,
                    bookedValue: 1,
                },
            },
            { $sort: { totalBookings: -1 } },
            { $limit: 6 },
        ]),
        Booking.aggregate([
            { $match: { status: { $nin: ["REJECTED", "CANCELLED"] } } },
            {
                $group: {
                    _id: "$packageId",
                    packageName: { $first: "$packageName" },
                    bookings: { $sum: 1 },
                    revenue: { $sum: "$totalAmount" },
                },
            },
            { $sort: { bookings: -1, revenue: -1 } },
            { $limit: 5 },
        ]),
        Booking.countDocuments({
            status: "COMPLETED",
            paymentStatus: "UNPAID",
        }),
    ]);
    const roleMap = Object.fromEntries(roleAgg.map((row) => [row._id, row.count]));
    const statusMap = Object.fromEntries(bookingStatusAgg.map((row) => [row._id, row.count]));
    const totalBookings = bookingStatusAgg.reduce((sum, row) => sum + row.count, 0);
    return {
        summary: {
            totalCustomers: roleMap.customer ?? 0,
            totalManagers: roleMap.manager ?? 0,
            totalPackages,
            totalBookings,
            totalCompletedEvents: statusMap.COMPLETED ?? 0,
            totalRevenueReceived: revenueAgg[0]?.totalRevenue ?? 0,
            successfulTransactions: revenueAgg[0]?.successfulTransactions ?? 0,
            awaitingPaymentCount,
        },
        statusDistribution: bookingStatusAgg.map((row) => ({
            status: row._id,
            count: row.count,
        })),
        monthlyRevenue: monthlyRevenue.map((row) => ({
            month: `${row._id.year}-${String(row._id.month).padStart(2, "0")}`,
            revenue: row.revenue,
            count: row.count,
        })),
        managerStats,
        popularPackages,
    };
};
export const analyticsService = {
    getCustomerOverview,
    getManagerOverview,
    getAdminOverview,
};
