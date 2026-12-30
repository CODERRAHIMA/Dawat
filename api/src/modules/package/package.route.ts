import { Router } from "express";
import { packageController } from "./package.controller.js";

const router = Router();

router.get("/", packageController.getAllPackages);
router.post("/", packageController.createPackage);
router.get("/my-packages", packageController.getMyPackages);
router.get("/:id", packageController.getPackageById);
router.patch("/:id", packageController.updatePackage);
router.delete("/:id", packageController.deletePackage);

export default router;
