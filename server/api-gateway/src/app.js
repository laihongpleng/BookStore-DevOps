
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { createProxyMiddleware } from "http-proxy-middleware";

import {
  metricsMiddleware,
  metricsHandler
} from "./metrics.js";

dotenv.config();

const app = express();

app.use(cors());

app.use(metricsMiddleware);

app.get("/metrics", metricsHandler);

app.get("/", (req, res) => {
  res.json({
    message: "API Gateway is running"
  });
});

// Book Service
app.use(
  "/api/books",
  createProxyMiddleware({
    target: process.env.BOOK_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: (path) => `/api/books${path}`
  })
);

// Order Service
app.use(
  "/api/orders",
  createProxyMiddleware({
    target: process.env.ORDER_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: (path) => `/api/orders${path}`
  })
);

// Customer Authentication
app.use(
  "/api/auth",
  createProxyMiddleware({
    target: process.env.USER_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: (path) => `/api/auth${path}`
  })
);

// Admin Login, Profile and Dashboard
app.use(
  "/api/admin",
  createProxyMiddleware({
    target: process.env.USER_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: (path) => `/api/admin${path}`
  })
);

// Shopping Cart
app.use(
  "/api/cart",
  createProxyMiddleware({
    target: process.env.ORDER_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: (path) => `/api/cart${path}`
  })
);

export default app;
