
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

// =====================================
// PUBLIC ROUTES - Customer Website
// =====================================

// Get all books
router.get("/", getBooks);

// Get books by category
router.get("/category/:category", getBooksByCategory);

// Get one book by ID
router.get("/:id", getBookById);


// =====================================
// ADMIN-ONLY ROUTES - Book Management
// =====================================

// Add a new book
router.post("/", protect, adminOnly, createBook);

// Update book information
router.put("/:id", protect, adminOnly, updateBook);

// Delete a book
router.delete("/:id", protect, adminOnly, deleteBook);


// =====================================
// ORDER SERVICE ROUTES - Stock Management
// =====================================

// Decrease stock when a customer places an order
router.patch("/:id/stock", decreaseBookStock);

// Increase stock when an order is cancelled
router.patch("/:id/stock/increase", increaseBookStock);


export default router;
