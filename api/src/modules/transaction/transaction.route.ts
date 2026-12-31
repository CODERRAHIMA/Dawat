import { Router } from "express";
import { transactionController } from "./transaction.controller.js";
import { requireRole, verifyJWT } from "../../middlewares/auth.middleware.js";

const router = Router();

router.use(verifyJWT);

router.post(
  "/checkout",
  requireRole("CUSTOMER"),
  transactionController.createCheckout
);
router.post(
  "/verify",
  requireRole("CUSTOMER", "ADMIN"),
  transactionController.verifySession
);
router.get(
  "/admin/all",
  requireRole("ADMIN"),
  transactionController.getAdminTransactions
);
router.get(
  "/manager/:managerId",
  requireRole("MANAGER", "ADMIN"),
  transactionController.getManagerTransactions
);
router.get(
  "/customer/:customerId",
  requireRole("CUSTOMER", "ADMIN"),
  transactionController.getCustomerTransactions
);

export const TransactionRoutes = router;
