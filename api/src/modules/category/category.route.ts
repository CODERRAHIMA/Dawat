// category.route.ts
import { Router } from "express";
import { CategoryController } from "./category.controller.js";
import { requireRole, verifyJWT } from "../../middlewares/auth.middleware.js";

const router = Router();

router.get("/", CategoryController.getAllCategories);
router.post("/", verifyJWT, requireRole("ADMIN"), CategoryController.createCategory);
router.patch("/:id", verifyJWT, requireRole("ADMIN"), CategoryController.updateCategory);
router.delete("/:id", verifyJWT, requireRole("ADMIN"), CategoryController.deleteCategory);

export const CategoryRoutes = router;
