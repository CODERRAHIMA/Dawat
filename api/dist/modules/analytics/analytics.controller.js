import { analyticsService } from "./analytics.service.js";
const getCustomerOverview = async (req, res) => {
    try {
        const customerId = String(req.params.customerId ?? "").trim();
        if (!customerId) {
            return res.status(400).json({
                success: false,
                message: "customerId is required.",
            });
        }
        if (req.user.role !== "ADMIN" && customerId !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Forbidden: you can only view your own analytics.",
            });
        }
        const data = await analyticsService.getCustomerOverview(customerId);
        return res.status(200).json({ success: true, data });
    }
    catch {
        return res.status(500).json({
            success: false,
            message: "Failed to load customer overview analytics.",
        });
    }
};
const getManagerOverview = async (req, res) => {
    try {
        const managerId = String(req.params.managerId ?? "").trim();
        if (!managerId) {
            return res.status(400).json({
                success: false,
                message: "managerId is required.",
            });
        }
        if (req.user.role !== "ADMIN" && managerId !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Forbidden: you can only view your own analytics.",
            });
        }
        const data = await analyticsService.getManagerOverview(managerId);
        return res.status(200).json({ success: true, data });
    }
    catch {
        return res.status(500).json({
            success: false,
            message: "Failed to load manager overview analytics.",
        });
    }
};
const getAdminOverview = async (_req, res) => {
    try {
        const data = await analyticsService.getAdminOverview();
        res.status(200).json({ success: true, data });
    }
    catch {
        res.status(500).json({
            success: false,
            message: "Failed to load admin overview analytics.",
        });
    }
};
export const analyticsController = {
    getCustomerOverview,
    getManagerOverview,
    getAdminOverview,
};
