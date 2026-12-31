import { Router } from "express";
import { packageController } from "./package.controller.js";
import { requireRole, verifyJWT } from "../../middlewares/auth.middleware.js";

const router = Router();

// Public routes
router.get("/", packageController.getAllPackages);

// Protected static routes (must stay above /:id)
router.get(
  "/my-packages",
  verifyJWT,
  requireRole("MANAGER", "ADMIN"),
  packageController.getMyPackages,
);
router.get(
  "/admin/all",
  verifyJWT,
  requireRole("ADMIN"),
  packageController.getAdminAllPackages,
);
router.delete(
  "/admin/:id",
  verifyJWT,
  requireRole("ADMIN"),
  packageController.deletePackageByAdmin,
);
router.patch(
  "/:id/visibility",
  verifyJWT,
  requireRole("ADMIN"),
  packageController.updatePackageVisibility,
);

// Public single package details
router.get("/:id", packageController.getPackageById);

// Protected write routes
router.post(
  "/",
  verifyJWT,
  requireRole("MANAGER", "ADMIN"),
  packageController.createPackage,
);
router.patch(
  "/:id",
  verifyJWT,
  requireRole("MANAGER", "ADMIN"),
  packageController.updatePackage,
);
router.delete(
  "/:id",
  verifyJWT,
  requireRole("MANAGER", "ADMIN"),
  packageController.deletePackage,
);

export default router;
