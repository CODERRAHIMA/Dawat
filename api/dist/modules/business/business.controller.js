import { businessService } from "./business.service.js";
const getAllBusinesses = async (_req, res) => {
    try {
        const result = await businessService.getAllBusinesses();
        return res.status(200).json({
            success: true,
            data: result,
        });
    }
    catch {
        res.status(500).json({
            success: false,
            message: "Failed to load catering managers.",
        });
    }
};
const updateBusinessStatus = async (req, res) => {
    try {
        const result = await businessService.updateBusinessStatus(req.params.id, {
            isActive: req.body?.isActive,
            approvalStatus: req.body?.approvalStatus,
        });
        if (!result) {
            return res.status(404).json({
                success: false,
                message: "Business not found.",
            });
        }
        res.status(200).json({
            success: true,
            data: result,
        });
    }
    catch (err) {
        const statusCode = typeof err === "object" &&
            err !== null &&
            "statusCode" in err &&
            typeof err.statusCode === "number"
            ? err.statusCode
            : 500;
        const message = err instanceof Error ? err.message : "Failed to update business status.";
        return res.status(statusCode).json({
            success: false,
            message,
        });
    }
};
const getBusinessByManagerId = async (req, res) => {
    try {
        const requestedManagerId = String(req.params.managerId);
        if (req.user.role !== "ADMIN" && requestedManagerId !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Forbidden: you can only view your own business profile.",
            });
        }
        const result = await businessService.getBusinessByManagerId(requestedManagerId);
        return res.status(200).json({ success: true, data: result });
    }
    catch {
        return res.status(500).json({
            success: false,
            message: "Failed to load business profile.",
        });
    }
};
const upsertBusinessByManagerId = async (req, res) => {
    try {
        const requestedManagerId = String(req.params.managerId);
        if (req.user.role !== "ADMIN" && requestedManagerId !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Forbidden: you can only update your own business profile.",
            });
        }
        const { businessName, description, phone, email, address, logo } = req.body ?? {};
        if (!businessName?.trim() ||
            !description?.trim() ||
            !phone?.trim() ||
            !email?.trim() ||
            !address?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Business name, description, phone, email, and address are required.",
            });
        }
        const result = await businessService.upsertBusinessByManagerId(requestedManagerId, { businessName, description, phone, email, address, logo });
        return res.status(200).json({ success: true, data: result });
    }
    catch {
        return res.status(500).json({
            success: false,
            message: "Failed to save business profile.",
        });
    }
};
export const businessController = {
    getAllBusinesses,
    updateBusinessStatus,
    getBusinessByManagerId,
    upsertBusinessByManagerId,
};
