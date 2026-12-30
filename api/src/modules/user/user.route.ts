// modules/user/user.route.ts
import { Router, type Request, type Response } from "express";
import mongoose from "mongoose";

const router = Router();
const ALLOWED_ROLES = ["customer", "manager", "admin"] as const;

router.get("/", async (_req: Request, res: Response) => {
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
      .find(
        {},
        {
          projection: {
            name: 1,
            email: 1,
            image: 1,
            role: 1,
            createdAt: 1,
          },
        }
      )
      .sort({ createdAt: -1 })
      .toArray();

    res.status(200).json({ success: true, data: users });
  } catch {
    res.status(500).json({
      success: false,
      message: "Failed to load users.",
    });
  }
});

router.patch("/:id/role", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const role = String(req.body?.role ?? "")
      .trim()
      .toLowerCase();

    if (!ALLOWED_ROLES.includes(role as (typeof ALLOWED_ROLES)[number])) {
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

    const filter = mongoose.Types.ObjectId.isValid(id as string)
      ? { _id: new mongoose.Types.ObjectId(id as string) }
      : ({ _id: id } as Record<string, unknown>);

    const result = await db
      .collection("user")
      .findOneAndUpdate(
        filter,
        { $set: { role, updatedAt: new Date() } },
        { returnDocument: "after" }
      );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    res.status(200).json({ success: true, data: result });
  } catch {
    res.status(500).json({
      success: false,
      message: "Failed to update user role.",
    });
  }
});

export const UserRoutes = router;