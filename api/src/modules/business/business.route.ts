import { Router } from "express";
import { businessController } from "./business.controller.js";
import { requireRole, verifyJWT } from "../../middlewares/auth.middleware.js";

const router = Router();

router.get("/", businessController.getAllBusinesses);
router.get(
  "/manager/:managerId",
  verifyJWT,
  requireRole("CUSTOMER", "MANAGER", "ADMIN"),
  businessController.getBusinessByManagerId
);
router.put(
  "/manager/:managerId",
  verifyJWT,
  requireRole("CUSTOMER", "MANAGER", "ADMIN"),
  businessController.upsertBusinessByManagerId
);
router.patch(
  "/:id/status",
  verifyJWT,
  requireRole("ADMIN"),
  businessController.updateBusinessStatus
);

export const BusinessRoutes = router;
