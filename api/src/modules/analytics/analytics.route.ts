// analytics.route.ts
import { Router } from "express";
import { analyticsController } from "./analytics.controller.js";

const router = Router();

router.get("/customer/:customerId", analyticsController.getCustomerOverview);
router.get("/manager/:managerId", analyticsController.getManagerOverview);
router.get("/admin", analyticsController.getAdminOverview);

export const AnalyticsRoutes = router;
