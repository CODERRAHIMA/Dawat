import { packageService } from "./package.service.js";
const SORTS = ["default", "price-asc", "price-desc"];
const asString = (value) => typeof value === "string" ? value.trim() : undefined;
const pickFrom = (allowed, value) => {
    const raw = asString(value);
    return raw && allowed.includes(raw)
        ? raw
        : undefined;
};
const asInt = (value, fallback) => {
    const raw = asString(value);
    if (!raw)
        return fallback;
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) ? parsed : fallback;
};
const asPrice = (value) => {
    const raw = asString(value);
    if (!raw)
        return undefined;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
};
// Get all public packages
const getAllPackages = async (req, res, next) => {
    try {
        const rawMin = asPrice(req.query.minPrice);
        const rawMax = asPrice(req.query.maxPrice);
        const [minPrice, maxPrice] = rawMin !== undefined && rawMax !== undefined && rawMin > rawMax
            ? [rawMax, rawMin]
            : [rawMin, rawMax];
        const rawCategory = asString(req.query.category);
        const query = {
            q: asString(req.query.q)?.slice(0, 80) || undefined,
            category: rawCategory && rawCategory !== "all" ? rawCategory : undefined,
            minPrice,
            maxPrice,
            sort: pickFrom(SORTS, req.query.sort) ?? "default",
            page: Math.max(1, asInt(req.query.page, 1)),
            limit: Math.min(24, Math.max(1, asInt(req.query.limit, 9))),
        };
        const { data, meta } = await packageService.getAllPackages(query);
        res.status(200).json({
            success: true,
            message: "Packages fetched successfully",
            data,
            meta,
        });
    }
    catch (error) {
        next(error);
    }
};
// Get manager's packages
const getMyPackages = async (req, res, next) => {
    try {
        const requestedEmail = asString(req.query.email)?.toLowerCase();
        const userEmail = req.user.email?.toLowerCase();
        if (req.user.role !== "ADMIN" &&
            requestedEmail &&
            userEmail &&
            requestedEmail !== userEmail) {
            res.status(403).json({
                success: false,
                message: "Forbidden: you can only view your own packages",
            });
            return;
        }
        const email = req.user.role === "ADMIN" ? (requestedEmail ?? userEmail) : userEmail;
        if (!email) {
            res.status(400).json({
                success: false,
                message: "Manager email is required",
            });
            return;
        }
        const data = await packageService.getMyPackages(email);
        res.status(200).json({
            success: true,
            message: "Manager packages fetched successfully",
            data,
        });
    }
    catch (error) {
        next(error);
    }
};
// Get single package by ID
const getPackageById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const packageData = await packageService.getPackageById(id);
        if (!packageData) {
            res.status(404).json({
                success: false,
                message: "Package not found",
            });
            return;
        }
        res.status(200).json({
            success: true,
            message: "Package fetched successfully",
            data: packageData,
        });
    }
    catch (error) {
        next(error);
    }
};
// Create a new catering package
const createPackage = async (req, res, next) => {
    try {
        const category = asString(req.body?.category);
        if (!category) {
            res.status(400).json({
                success: false,
                message: "Valid catering category is required",
            });
            return;
        }
        const payload = req.user.role === "ADMIN"
            ? { ...req.body, category }
            : {
                ...req.body,
                category,
                managerId: req.user.id,
                email: req.user.email ?? req.body?.email,
            };
        const data = await packageService.createPackage(payload);
        res.status(201).json({
            success: true,
            message: "Package created successfully",
            data,
        });
    }
    catch (error) {
        if (error instanceof Error && "statusCode" in error) {
            const statusCode = Number(error.statusCode);
            if (Number.isInteger(statusCode) &&
                statusCode >= 400 &&
                statusCode < 600) {
                res.status(statusCode).json({
                    success: false,
                    message: error.message,
                });
                return;
            }
        }
        next(error);
    }
};
// Update an existing catering package
const updatePackage = async (req, res, next) => {
    try {
        const { id } = req.params;
        if (req.body?.category !== undefined && !asString(req.body.category)) {
            res.status(400).json({
                success: false,
                message: "Valid catering category is required",
            });
            return;
        }
        const payload = req.user.role === "ADMIN"
            ? req.body
            : {
                ...req.body,
                managerId: req.user.id,
                email: req.user.email ?? req.body?.email,
            };
        const data = await packageService.updatePackage(id, payload);
        res.status(200).json({
            success: true,
            message: "Package updated successfully",
            data,
        });
    }
    catch (error) {
        if (error instanceof Error && "statusCode" in error) {
            const statusCode = Number(error.statusCode);
            if (Number.isInteger(statusCode) &&
                statusCode >= 400 &&
                statusCode < 600) {
                res.status(statusCode).json({
                    success: false,
                    message: error.message,
                });
                return;
            }
        }
        next(error);
    }
};
// Delete a catering package
const deletePackage = async (req, res, next) => {
    try {
        const { id } = req.params;
        const requestedEmail = (asString(req.query.email) ?? asString(req.body?.email))?.toLowerCase();
        const userEmail = req.user.email?.toLowerCase();
        if (req.user.role !== "ADMIN" &&
            requestedEmail &&
            userEmail &&
            requestedEmail !== userEmail) {
            res.status(403).json({
                success: false,
                message: "Forbidden: you can only delete your own packages",
            });
            return;
        }
        const email = req.user.role === "ADMIN" ? (requestedEmail ?? userEmail) : userEmail;
        if (!email) {
            res.status(400).json({
                success: false,
                message: "Manager email is required",
            });
            return;
        }
        const data = await packageService.deletePackage(id, email);
        res.status(200).json({
            success: true,
            message: "Package deleted successfully",
            data,
        });
    }
    catch (error) {
        if (error instanceof Error && "statusCode" in error) {
            const statusCode = Number(error.statusCode);
            if (Number.isInteger(statusCode) &&
                statusCode >= 400 &&
                statusCode < 600) {
                res.status(statusCode).json({
                    success: false,
                    message: error.message,
                });
                return;
            }
        }
        next(error);
    }
};
// Admin: get all packages (published, hidden, and draft)
const getAdminAllPackages = async (_req, res, next) => {
    try {
        const data = await packageService.getAdminAllPackages();
        res.status(200).json({
            success: true,
            message: "All packages fetched successfully",
            data,
        });
    }
    catch (error) {
        next(error);
    }
};
// Admin: toggle package visibility (isActive)
const updatePackageVisibility = async (req, res, next) => {
    try {
        const { id } = req.params;
        const data = await packageService.updatePackageVisibility(id, req.body ?? {});
        res.status(200).json({
            success: true,
            message: "Package visibility updated successfully",
            data,
        });
    }
    catch (error) {
        if (error instanceof Error && "statusCode" in error) {
            const statusCode = Number(error.statusCode);
            if (Number.isInteger(statusCode) &&
                statusCode >= 400 &&
                statusCode < 600) {
                res.status(statusCode).json({
                    success: false,
                    message: error.message,
                });
                return;
            }
        }
        next(error);
    }
};
// Admin: delete package if no booking references it
const deletePackageByAdmin = async (req, res, next) => {
    try {
        const { id } = req.params;
        const data = await packageService.deletePackageByAdmin(id);
        res.status(200).json({
            success: true,
            message: "Package removed successfully",
            data,
        });
    }
    catch (error) {
        if (error instanceof Error && "statusCode" in error) {
            const statusCode = Number(error.statusCode);
            if (Number.isInteger(statusCode) &&
                statusCode >= 400 &&
                statusCode < 600) {
                res.status(statusCode).json({
                    success: false,
                    message: error.message,
                });
                return;
            }
        }
        next(error);
    }
};
export const packageController = {
    getAllPackages,
    getMyPackages,
    getPackageById,
    createPackage,
    updatePackage,
    deletePackage,
    getAdminAllPackages,
    updatePackageVisibility,
    deletePackageByAdmin,
};
