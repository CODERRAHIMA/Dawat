// transaction.route.ts
import { Router } from "express";
import { transactionController } from "./transaction.controller.js";

const router = Router();

router.post("/checkout", transactionController.createCheckout);
router.post("/verify", transactionController.verifySession);
router.get("/admin/all", transactionController.getAdminTransactions);
router.get("/manager/:managerId", transactionController.getManagerTransactions);
router.get(
  "/customer/:customerId",
  transactionController.getCustomerTransactions
);

export const TransactionRoutes = router;
