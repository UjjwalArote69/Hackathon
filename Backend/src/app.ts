import express from "express";
import cors from "cors";
import { env } from "./config/env";
import authRoutes from "./routes/auth.route";
import ngoRoutes from "./routes/ngo.route";
import resourceRoutes from "./routes/resource.route";
import needRoutes from "./routes/need.route";
import matchRoutes from "./routes/match.route";

export const createApp = () => {
  const app = express();

  app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
  app.use(express.json());

  app.get("/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  app.use("/auth", authRoutes);
  app.use("/ngo", ngoRoutes);
  app.use("/resources", resourceRoutes);
  app.use("/needs", needRoutes);
  app.use("/matching", matchRoutes);

  app.use((req, res) => {
    res.status(404).json({
      success: false,
      message: `Route not found: ${req.method} ${req.path}`
    });
  });

  return app;
};
