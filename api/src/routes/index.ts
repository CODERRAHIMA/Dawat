import { Router } from "express";
import packageRoutes from "../modules/package/package.route.js";
import imageRoutes from "../modules/image/image.route.js";
import { CategoryRoutes } from "../modules/category/category.route.js";
import { BusinessRoutes } from "../modules/business/business.route.js";
import { UserRoutes } from "../modules/user/user.route.js";
import { BookingRoutes } from "../modules/booking/booking.route.js";
import { TransactionRoutes } from "../modules/transaction/transaction.route.js";
import { AnalyticsRoutes } from "../modules/analytics/analytics.route.js";
import { AssistantRoutes } from "../modules/assistant/assistant.route.js";
import { ReviewRoutes } from "../modules/review/review.route.js";

const router = Router();

router.use("/users", UserRoutes);
router.use("/packages", packageRoutes);
router.use("/upload", imageRoutes);
router.use("/categories", CategoryRoutes);
router.use("/businesses", BusinessRoutes);
router.use("/bookings", BookingRoutes);
router.use("/transactions", TransactionRoutes);
router.use("/analytics", AnalyticsRoutes);
router.use("/assistant", AssistantRoutes);
router.use("/reviews", ReviewRoutes);

export default router;