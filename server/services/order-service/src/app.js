
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

// Existing routes
import orderRoutes from "./routes/orderRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";

// New Admin order routes
import adminOrderRoutes from "./routes/adminOrderRoutes.js";

// Monitoring
import {
  metricsMiddleware,
  metricsHandler
} from "./metrics.js";

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Metrics
app.use(metricsMiddleware);
app.get("/metrics", metricsHandler);

// Health check
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Order Service is running!"
  });
});

// Customer order routes
app.use("/api/orders", orderRoutes);

// Admin protected order routes
app.use("/api/admin/orders", adminOrderRoutes);

// Existing shopping cart routes
app.use("/api/cart", cartRoutes);

export default app;
