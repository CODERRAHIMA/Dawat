import { Router } from "express";
import { businessController } from "./business.controller.js";

const router = Router();

router.get("/", businessController.getAllBusinesses);
router.patch("/:id/status", businessController.updateBusinessStatus);

export const BusinessRoutes = router;