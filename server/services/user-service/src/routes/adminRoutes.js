
import express from "express";

import {
  adminLogin,
  getAdminProfile,
  getAdminDashboard
} from "../controllers/adminController.js";

import adminAuth from "../middleware/adminAuth.js";

const router = express.Router();

// Public login
router.post("/login", adminLogin);

// Protected routes
router.get("/me", adminAuth, getAdminProfile);
router.get("/dashboard", adminAuth, getAdminDashboard);

export default router;
