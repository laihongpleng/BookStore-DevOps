
import express from "express";

import {
  getAllOrders,
  updateOrderStatus
} from "../controllers/orderController.js";

import adminAuth from "../middleware/adminAuth.js";

const router = express.Router();

router.use(adminAuth);

router.get("/", getAllOrders);
router.put("/:id/status", updateOrderStatus);

export default router;
