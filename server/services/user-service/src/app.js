
import express from "express";
import cors from "cors";

import authRoutes from "./routes/authRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

import {
  metricsMiddleware,
  metricsHandler
} from "./metrics.js";

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173"
}));

app.use(express.json());

app.use(metricsMiddleware);

app.get("/metrics", metricsHandler);

// Existing Customer authentication
app.use("/api/auth", authRoutes);

// New Admin authentication and dashboard
app.use("/api/admin", adminRoutes);

app.get("/", (req, res) => {
  res.status(200).json({
    message: "User Service is running!"
  });
});

export default app;
