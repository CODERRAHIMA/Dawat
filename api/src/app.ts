import express, { Application } from "express";
import {Request, Response} from "express";
import cors from "cors";
import routes from './routes/index.js';
import globalErrorHandler from './middlewares/error.middleware.js';
import { transactionController } from "./modules/transaction/transaction.controller.js";

const app: Application = express();
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.post(
  "/api/v1/transactions/webhook",
  express.raw({ type: "application/json" }),
  transactionController.handleWebhook
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use('/api/v1', routes);

app.get("/", (req:Request, res:Response) => {
  res.status(200).json({
    success: true,
    message: "Express TypeScript API is running",
  });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'API route not found',
  });
});

// Global Error Handler
app.use(globalErrorHandler);

export default app;
