import { Router } from "express";
import packageRoutes from "../modules/package/package.route.js";
import imageRoutes from "../modules/image/image.route.js";
import { CategoryRoutes } from "../modules/category/category.route.js";

const router = Router();

router.use("/packages", packageRoutes);
router.use("/upload", imageRoutes);
router.use("/categories", CategoryRoutes);

export default router;
