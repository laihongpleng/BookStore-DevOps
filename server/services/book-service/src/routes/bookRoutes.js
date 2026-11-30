import express from "express";

import {
  createBook,
  getBooks,
  getBooksByCategory,
  getBookById,
  updateBook,
  deleteBook,
  decreaseBookStock,
  increaseBookStock
} from "../controllers/bookController.js";

import protect from "../middleware/authMiddleware.js";
import adminOnly from "../middleware/adminMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", getBooks);
router.get("/category/:category", getBooksByCategory);
router.get("/:id", getBookById);

// Admin-only routes
router.post("/", protect, adminOnly, createBook);
router.put("/:id", protect, adminOnly, updateBook);
router.delete("/:id", protect, adminOnly, deleteBook);
router.patch("/:id/stock", decreaseBookStock);
router.patch("/:id/stock/increase", increaseBookStock);

export default router;