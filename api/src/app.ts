import express, { Application, type Request, type Response } from "express";
import cors from "cors";
import mongoose from "mongoose";
import routes from "./routes/index.js";
import globalErrorHandler from "./middlewares/error.middleware.js";
import { env } from "./config/env.js";
import { transactionController } from "./modules/transaction/transaction.controller.js";

const app: Application = express();

app.use(
  cors({
    origin: (process.env.CLIENT_URL || "http://localhost:3000").replace(
      /\/$/,
      "",
    ),
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

let connectPromise: Promise<typeof mongoose> | null = null;

app.use("/api/v1", async (_req, _res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      connectPromise ??= mongoose.connect(env.DATABASE_URL);
      await connectPromise;
    }
    next();
  } catch (err) {
    connectPromise = null;
    next(err);
  }
});

app.post(
  "/api/v1/transactions/webhook",
  express.raw({ type: "application/json" }),
  transactionController.handleWebhook,
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use("/api/v1", routes);

app.get("/", async (_req: Request, res: Response) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      connectPromise ??= mongoose.connect(env.DATABASE_URL);
      await connectPromise;
    }

    const db = mongoose.connection.db;
    const collections = db ? await db.listCollections().toArray() : [];
    const counts: Record<string, number> = {};

    if (db) {
      for (const col of collections) {
        counts[col.name] = await db.collection(col.name).countDocuments();
      }
    }

    res.status(200).json({
      success: true,
      dbName: mongoose.connection.name,
      counts,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err instanceof Error ? err.message : "DB check failed",
    });
  }
});

// 404 Handler
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
  });
});

// Global Error Handler
app.use(globalErrorHandler);

export default app;
