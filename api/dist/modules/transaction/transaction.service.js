import crypto from "crypto";
import mongoose from "mongoose";
import Stripe from "stripe";
import Booking from "../booking/booking.model.js";
import Transaction from "./transaction.model.js";
function getStripeClient() {
    const key = process.env.STRIPE_SECRET_KEY?.trim();
    if (!key) {
        throw Object.assign(new Error("STRIPE_SECRET_KEY is missing in server environment."), { statusCode: 500 });
    }
    return new Stripe(key);
}
function generateTransactionId() {
    return `TXN-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}
const createCheckoutSession = async (bookingId, customerId) => {
    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
        throw Object.assign(new Error("Invalid booking ID."), { statusCode: 400 });
    }
    const booking = await Booking.findById(bookingId);
    if (!booking) {
        throw Object.assign(new Error("Booking not found."), { statusCode: 404 });
    }
    if (booking.customerId !== customerId) {
        throw Object.assign(new Error("You can only pay for your own booking."), {
            statusCode: 403,
        });
    }
    if (booking.status !== "COMPLETED") {
        throw Object.assign(new Error("Payment is only available after the event is completed."), { statusCode: 400 });
    }
    if (booking.paymentStatus === "PAID") {
        throw Object.assign(new Error("This booking has already been paid."), {
            statusCode: 409,
        });
    }
    const alreadyPaidTxn = await Transaction.findOne({
        bookingId: booking._id,
        status: "PAID",
    }).lean();
    if (alreadyPaidTxn) {
        throw Object.assign(new Error("A successful payment already exists for this booking."), { statusCode: 409 });
    }
    const stripe = getStripeClient();
    const clientUrl = (process.env.CLIENT_URL || "http://localhost:3000").replace(/\/$/, "");
    const transactionId = generateTransactionId();
    const amount = Number(booking.totalAmount);
    const session = await stripe.checkout.sessions.create({
        mode: "payment",
        customer_email: booking.customerEmail,
        line_items: [
            {
                price_data: {
                    currency: "bdt",
                    unit_amount: Math.round(amount * 100),
                    product_data: {
                        name: booking.packageName,
                        description: `Full catering payment (${booking.guestCount} guests)`,
                    },
                },
                quantity: 1,
            },
        ],
        metadata: {
            bookingId: String(booking._id),
            transactionId,
            customerId: booking.customerId,
        },
        success_url: `${clientUrl}/dashboard/customer/payment/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${clientUrl}/dashboard/customer/payment/cancel?booking_id=${booking._id}`,
    });
    await Transaction.create({
        transactionId,
        bookingId: booking._id,
        packageId: booking.packageId,
        packageName: booking.packageName,
        businessId: booking.businessId,
        managerId: booking.managerId,
        customerId: booking.customerId,
        customerName: booking.customerName,
        customerEmail: booking.customerEmail,
        amount,
        currency: "BDT",
        status: "PENDING",
        stripeSessionId: session.id,
    });
    booking.stripeSessionId = session.id;
    await booking.save();
    return {
        checkoutUrl: session.url,
        sessionId: session.id,
        transactionId,
    };
};
const verifyCheckoutSession = async (sessionId, actor) => {
    const cleanSessionId = sessionId.trim();
    if (!cleanSessionId) {
        throw Object.assign(new Error("Stripe session ID is required."), {
            statusCode: 400,
        });
    }
    const txn = await Transaction.findOne({ stripeSessionId: cleanSessionId });
    if (!txn) {
        throw Object.assign(new Error("Transaction record not found."), {
            statusCode: 404,
        });
    }
    if (actor && actor.role !== "ADMIN" && txn.customerId !== actor.id) {
        throw Object.assign(new Error("Forbidden: you can only verify your own payment."), { statusCode: 403 });
    }
    const stripe = getStripeClient();
    const session = await stripe.checkout.sessions.retrieve(cleanSessionId);
    if (txn.status === "PAID") {
        return txn.toObject();
    }
    if (session.payment_status !== "paid") {
        txn.status = "FAILED";
        await txn.save();
        throw Object.assign(new Error("Stripe payment is not completed yet."), {
            statusCode: 400,
        });
    }
    const paidAt = new Date();
    txn.status = "PAID";
    txn.stripePaymentIntentId =
        typeof session.payment_intent === "string" ? session.payment_intent : null;
    txn.paidAt = paidAt;
    await txn.save();
    await Booking.findByIdAndUpdate(txn.bookingId, {
        $set: {
            paymentStatus: "PAID",
            stripeSessionId: cleanSessionId,
            paidAt,
        },
    });
    return txn.toObject();
};
const handleStripeWebhook = async (rawBody, signature) => {
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
    if (!webhookSecret) {
        throw Object.assign(new Error("STRIPE_WEBHOOK_SECRET is missing in server environment."), { statusCode: 500 });
    }
    const stripe = getStripeClient();
    let event;
    try {
        event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
    }
    catch {
        throw Object.assign(new Error("Invalid Stripe webhook signature."), {
            statusCode: 400,
        });
    }
    if (event.type === "checkout.session.completed" ||
        event.type === "checkout.session.async_payment_succeeded") {
        const session = event.data.object;
        if (session.payment_status === "paid" && session.id) {
            await verifyCheckoutSession(session.id);
        }
    }
    else if (event.type === "checkout.session.expired" ||
        event.type === "checkout.session.async_payment_failed") {
        const session = event.data.object;
        if (session.id) {
            await Transaction.findOneAndUpdate({ stripeSessionId: session.id, status: "PENDING" }, { $set: { status: "FAILED" } });
        }
    }
    return { received: true, eventType: event.type };
};
const getCustomerTransactions = async (customerId) => {
    return await Transaction.find({ customerId }).sort({ createdAt: -1 }).lean();
};
const getManagerTransactions = async (managerId) => {
    const [transactions, awaitingBookings] = await Promise.all([
        Transaction.find({ managerId }).sort({ createdAt: -1 }).lean(),
        Booking.find({
            managerId,
            status: "COMPLETED",
            paymentStatus: "UNPAID",
        })
            .sort({ updatedAt: -1 })
            .lean(),
    ]);
    const totalReceived = transactions
        .filter((t) => t.status === "PAID")
        .reduce((sum, t) => sum + Number(t.amount || 0), 0);
    const pendingAmount = awaitingBookings.reduce((sum, b) => sum + Number(b.totalAmount || 0), 0);
    return {
        transactions,
        awaitingBookings,
        summary: {
            totalReceived,
            pendingAmount,
            successfulCount: transactions.filter((t) => t.status === "PAID").length,
        },
    };
};
const getAdminTransactions = async (status) => {
    const filter = {};
    if (status && status !== "ALL") {
        filter.status = status;
    }
    const [transactions, allPaid, awaitingBookings] = await Promise.all([
        Transaction.find(filter)
            .populate("businessId", "businessName email")
            .sort({ createdAt: -1 })
            .lean(),
        Transaction.find({ status: "PAID" }).select("amount").lean(),
        Booking.find({
            status: "COMPLETED",
            paymentStatus: "UNPAID",
        })
            .populate("businessId", "businessName email")
            .sort({ updatedAt: -1 })
            .lean(),
    ]);
    const totalPlatformRevenue = allPaid.reduce((sum, t) => sum + Number(t.amount || 0), 0);
    return {
        transactions,
        awaitingBookings,
        totalPlatformRevenue,
    };
};
export const transactionService = {
    createCheckoutSession,
    verifyCheckoutSession,
    handleStripeWebhook,
    getCustomerTransactions,
    getManagerTransactions,
    getAdminTransactions,
};
