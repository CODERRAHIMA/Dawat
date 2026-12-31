import { Router } from "express";
import mongoose from "mongoose";
import { requireRole, verifyJWT } from "../../middlewares/auth.middleware.js";
const router = Router();
const ALLOWED_ROLES = ["customer", "manager", "admin"];
router.use(verifyJWT);
router.get("/", requireRole("ADMIN"), async (_req, res) => {
    try {
        const db = mongoose.connection.db;
        if (!db) {
            return res.status(500).json({
                success: false,
                message: "Database connection is not ready.",
            });
        }
        const users = await db
            .collection("user")
            .find({}, {
            projection: {
                name: 1,
                email: 1,
                image: 1,
                role: 1,
                createdAt: 1,
            },
        })
            .sort({ createdAt: -1 })
            .toArray();
        return res.status(200).json({ success: true, data: users });
    }
    catch {
        return res.status(500).json({
            success: false,
            message: "Failed to load users.",
        });
    }
});
router.patch("/:id/role", requireRole("ADMIN"), async (req, res) => {
    try {
        const { id } = req.params;
        const role = String(req.body?.role ?? "")
            .trim()
            .toLowerCase();
        if (!ALLOWED_ROLES.includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Role must be customer, manager, or admin.",
            });
        }
        const db = mongoose.connection.db;
        if (!db) {
            return res.status(500).json({
                success: false,
                message: "Database connection is not ready.",
            });
        }
        const filter = mongoose.Types.ObjectId.isValid(id)
            ? { _id: new mongoose.Types.ObjectId(id) }
            : { _id: id };
        const result = await db
            .collection("user")
            .findOneAndUpdate(filter, { $set: { role, updatedAt: new Date() } }, { returnDocument: "after" });
        if (!result) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
            });
        }
        return res.status(200).json({ success: true, data: result });
    }
    catch {
        return res.status(500).json({
            success: false,
            message: "Failed to update user role.",
        });
    }
});
router.get("/:id/profile", async (req, res) => {
    try {
        const id = String(req.params.id);
        if (req.user.role !== "ADMIN" && id !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Forbidden: you can only view your own profile.",
            });
        }
        const db = mongoose.connection.db;
        if (!db) {
            return res.status(500).json({
                success: false,
                message: "Database connection is not ready.",
            });
        }
        const filter = mongoose.Types.ObjectId.isValid(id)
            ? { _id: new mongoose.Types.ObjectId(id) }
            : { _id: id };
        const user = await db.collection("user").findOne(filter, {
            projection: {
                name: 1,
                email: 1,
                image: 1,
                phone: 1,
                address: 1,
                role: 1,
                createdAt: 1,
            },
        });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
            });
        }
        return res.status(200).json({ success: true, data: user });
    }
    catch {
        return res.status(500).json({
            success: false,
            message: "Failed to load profile.",
        });
    }
});
router.patch("/:id/profile", async (req, res) => {
    try {
        const id = String(req.params.id);
        if (req.user.role !== "ADMIN" && id !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Forbidden: you can only update your own profile.",
            });
        }
        const name = String(req.body?.name ?? "").trim();
        const phone = String(req.body?.phone ?? "").trim();
        const address = String(req.body?.address ?? "").trim();
        const rawImage = req.body?.image;
        const image = typeof rawImage === "string" && rawImage.trim()
            ? rawImage.trim()
            : "/defaultProfile.jpg";
        if (!name) {
            return res.status(400).json({
                success: false,
                message: "Full name is required.",
            });
        }
        const db = mongoose.connection.db;
        if (!db) {
            return res.status(500).json({
                success: false,
                message: "Database connection is not ready.",
            });
        }
        const filter = mongoose.Types.ObjectId.isValid(id)
            ? { _id: new mongoose.Types.ObjectId(id) }
            : { _id: id };
        const result = await db.collection("user").findOneAndUpdate(filter, {
            $set: {
                name,
                image,
                phone,
                address,
                updatedAt: new Date(),
            },
        }, {
            returnDocument: "after",
            projection: {
                name: 1,
                email: 1,
                image: 1,
                phone: 1,
                address: 1,
                role: 1,
                createdAt: 1,
            },
        });
        if (!result) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
            });
        }
        return res.status(200).json({ success: true, data: result });
    }
    catch {
        return res.status(500).json({
            success: false,
            message: "Failed to update profile.",
        });
    }
});
export const UserRoutes = router;
