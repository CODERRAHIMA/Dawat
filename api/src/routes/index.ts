import { Router } from 'express';
import packageRoutes from "../modules/package/package.route.js";

const router = Router();

router.use("/packages", packageRoutes);

export default router;