import { Router } from "express";
import { businessController } from "./business.controller.js";

const router = Router();

router.get("/", businessController.getAllBusinesses);
router.get("/manager/:managerId", businessController.getBusinessByManagerId);
router.put("/manager/:managerId", businessController.upsertBusinessByManagerId);
router.patch("/:id/status", businessController.updateBusinessStatus);

export const BusinessRoutes = router;