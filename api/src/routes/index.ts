import { Router } from 'express';
import healthRoutes from '../modules/health/health.route.js';
import packageRoutes from "../modules/package/package.route.js";

const router = Router();

router.use('/health', healthRoutes);
router.use("/packages", packageRoutes);

export default router;