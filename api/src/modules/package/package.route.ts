import { Router } from "express";
import { packageController } from "./package.controller.js";

const router = Router();

router.get("/", packageController.getAllPackages);
router.post("/", packageController.createPackage);
router.get("/my-packages", packageController.getMyPackages);
router.get("/admin/all", packageController.getAdminAllPackages);
router.delete("/admin/:id", packageController.deletePackageByAdmin);
router.patch("/:id/visibility", packageController.updatePackageVisibility);
router.get("/:id", packageController.getPackageById);
router.patch("/:id", packageController.updatePackage);
router.delete("/:id", packageController.deletePackage);

export default router;
