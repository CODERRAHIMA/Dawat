import { Router } from "express";
import { packageController } from "./package.controller.js";

const router = Router();

router.get("/", packageController.getAllPackages);
router.get("/:id", packageController.getPackageById);

export default router;