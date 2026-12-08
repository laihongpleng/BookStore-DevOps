
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import orderRoutes from "./routes/orderRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import { metricsMiddleware, metricsHandler } from "./metrics.js";


dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use(metricsMiddleware);
app.get("/metrics", metricsHandler);

app.get("/", (req, res) => {
  res.send("Order Service is running!");
});

app.use("/api/orders", orderRoutes);
app.use("/api/cart", cartRoutes);

export default app;
