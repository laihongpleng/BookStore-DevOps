import express from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes.js";
import { metricsMiddleware, metricsHandler } from "./metrics.js";


const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL
}));

app.use(express.json());

app.use(metricsMiddleware);
app.get("/metrics", metricsHandler);

app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "User Service is running!"
  });
});

export default app;
