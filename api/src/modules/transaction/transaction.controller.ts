// transaction.controller.ts
import type { Request, Response } from "express";
import { transactionService } from "./transaction.service.js";

function getErrorMeta(err: unknown) {
  const statusCode =
    typeof err === "object" &&
    err !== null &&
    "statusCode" in err &&
    typeof (err as { statusCode?: unknown }).statusCode === "number"
      ? (err as { statusCode: number }).statusCode
      : 500;
  const message =
    err instanceof Error ? err.message : "Unexpected transaction error.";
  return { statusCode, message };
}

const createCheckout = async (req: Request, res: Response) => {
  try {
    const bookingId = String(req.body?.bookingId ?? "").trim();
    const customerId = req.user!.id;

    if (!bookingId) {
      return res.status(400).json({
        success: false,
        message: "bookingId is required.",
      });
    }

    const data = await transactionService.createCheckoutSession(
      bookingId,
      customerId,
    );
    return res.status(200).json({ success: true, data });
  } catch (err) {
    const { statusCode, message } = getErrorMeta(err);
    return res.status(statusCode).json({ success: false, message });
  }
};

const verifySession = async (req: Request, res: Response) => {
  try {
    const sessionId = String(req.body?.sessionId ?? "").trim();
    const data = await transactionService.verifyCheckoutSession(
      sessionId,
      req.user!,
    );
    return res.status(200).json({ success: true, data });
  } catch (err) {
    const { statusCode, message } = getErrorMeta(err);
    return res.status(statusCode).json({ success: false, message });
  }
};

const handleWebhook = async (req: Request, res: Response) => {
  try {
    const signature = req.headers["stripe-signature"];
    if (typeof signature !== "string" || !Buffer.isBuffer(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Missing Stripe signature or raw request body.",
      });
    }

    const data = await transactionService.handleStripeWebhook(
      req.body,
      signature,
    );
    return res.status(200).json({ success: true, data });
  } catch (err) {
    const { statusCode, message } = getErrorMeta(err);
    return res.status(statusCode).json({ success: false, message });
  }
};

const getCustomerTransactions = async (req: Request, res: Response) => {
  try {
    const requestedCustomerId = String(req.params.customerId);
    if (req.user!.role !== "ADMIN" && requestedCustomerId !== req.user!.id) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: you can only view your own transactions.",
      });
    }

    const data = await transactionService.getCustomerTransactions(
      requestedCustomerId,
    );
    return res.status(200).json({ success: true, data });
  } catch (err) {
    const { statusCode, message } = getErrorMeta(err);
    return res.status(statusCode).json({ success: false, message });
  }
};

const getManagerTransactions = async (req: Request, res: Response) => {
  try {
    const requestedManagerId = String(req.params.managerId);
    if (req.user!.role !== "ADMIN" && requestedManagerId !== req.user!.id) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: you can only view your own transactions.",
      });
    }

    const data = await transactionService.getManagerTransactions(
      requestedManagerId,
    );
    return res.status(200).json({ success: true, data });
  } catch (err) {
    const { statusCode, message } = getErrorMeta(err);
    return res.status(statusCode).json({ success: false, message });
  }
};

const getAdminTransactions = async (req: Request, res: Response) => {
  try {
    const status =
      typeof req.query.status === "string" ? req.query.status : undefined;
    const data = await transactionService.getAdminTransactions(status);
    res.status(200).json({ success: true, data });
  } catch (err) {
    const { statusCode, message } = getErrorMeta(err);
    res.status(statusCode).json({ success: false, message });
  }
};

export const transactionController = {
  createCheckout,
  verifySession,
  handleWebhook,
  getCustomerTransactions,
  getManagerTransactions,
  getAdminTransactions,
};
