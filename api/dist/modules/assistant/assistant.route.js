import { Router } from "express";
import { assistantService } from "./assistant.service.js";
const router = Router();
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX = 15;
const rateLimitStore = new Map();
const checkRateLimit = (clientKey) => {
    const now = Date.now();
    const entry = rateLimitStore.get(clientKey);
    if (!entry || now >= entry.resetAt) {
        if (rateLimitStore.size > 2000) {
            for (const [key, value] of rateLimitStore.entries()) {
                if (now >= value.resetAt)
                    rateLimitStore.delete(key);
            }
        }
        rateLimitStore.set(clientKey, {
            count: 1,
            resetAt: now + RATE_LIMIT_WINDOW_MS,
        });
        return true;
    }
    if (entry.count >= RATE_LIMIT_MAX) {
        return false;
    }
    entry.count += 1;
    return true;
};
router.post("/chat", async (req, res) => {
    try {
        const forwarded = req.headers["x-forwarded-for"];
        const clientIp = (typeof forwarded === "string"
            ? forwarded.split(",")[0]?.trim()
            : undefined) ||
            req.ip ||
            "unknown";
        if (!checkRateLimit(clientIp)) {
            return res.status(429).json({
                success: false,
                message: "Too many messages. Please wait a minute and try again.",
            });
        }
        const message = String(req.body?.message ?? "").trim();
        if (!message) {
            return res.status(400).json({
                success: false,
                message: "Please enter a question for Dawat Assistant.",
            });
        }
        const rawHistory = Array.isArray(req.body?.history) ? req.body.history : [];
        const history = rawHistory
            .filter((item) => typeof item === "object" &&
            item !== null &&
            "role" in item &&
            (item.role === "user" || item.role === "assistant") &&
            "content" in item &&
            typeof item.content === "string" &&
            item.content.trim().length > 0)
            .slice(-8);
        const data = await assistantService.askDawatAssistant(message, history);
        return res.status(200).json({ success: true, data });
    }
    catch (err) {
        const statusCode = typeof err === "object" &&
            err !== null &&
            "statusCode" in err &&
            typeof err.statusCode === "number"
            ? err.statusCode
            : 500;
        const message = err instanceof Error ? err.message : "Dawat Assistant is unavailable.";
        return res.status(statusCode).json({ success: false, message });
    }
});
export const AssistantRoutes = router;
