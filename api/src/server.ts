import app from "./app.js";
import { env } from "./config/env.js";
import connectDB from "./config/db.js";

const startServer = async () => {
  try {
    await connectDB();

    if (!process.env.VERCEL) {
      app.listen(env.PORT, () => {
        console.log(`Dawat server running on port ${env.PORT}`);
      });
    }
  } catch (error) {
    console.error("Server startup failed:", error);
    if (!process.env.VERCEL) {
      process.exit(1);
    }
  }
};

void startServer();

export default app;
