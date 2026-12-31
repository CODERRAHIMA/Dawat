import { Router } from "express";
import { analyticsController } from "./analytics.controller.js";
import { requireRole, verifyJWT } from "../../middlewares/auth.middleware.js";

const router = Router();

router.use(verifyJWT);

router.get(
  "/customer/:customerId",
  requireRole("CUSTOMER", "ADMIN"),
  analyticsController.getCustomerOverview
);
router.get(
  "/manager/:managerId",
  requireRole("MANAGER", "ADMIN"),
  analyticsController.getManagerOverview
);
router.get(
  "/admin",
  requireRole("ADMIN"),
  analyticsController.getAdminOverview
);

export const AnalyticsRoutes = router;
