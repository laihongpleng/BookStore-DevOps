
import Book from "../models/Book.js";

// Add a new book
async function createBook(req, res) {
  try {
    const {
      title,
      author,
      description,
      price,
      category,
      image,
      stock
    } = req.body;

    const newBook = await Book.create({
      title,
      author,
      description,
      price,
      category,
      image,
      stock
    });

    res.status(201).json({
      message: "Book created successfully",
      book: newBook
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to create book",
      error: error.message
    });
  }
}

async function getBooks(req, res) {
  try {
    const filter = {};

    if (req.query.createdAfter) {
      const date = new Date(req.query.createdAfter);

      if (isNaN(date.getTime())) {
        return res.status(400).json({
          message: "Invalid createdAfter date"
        });
      }

      filter.createdAt = {
        $gte: date
      };
    }

    const books = await Book.find(filter).sort({
      createdAt: -1
    });

    res.status(200).json({
      message: "Books retrieved successfully",
      books
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to get books",
      error: error.message
    });
  }
}


 // Get book by ID
async function getBookById(req, res) {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        message: "Book not found"
      });
    }

    res.status(200).json({
      message: "Book retrieved successfully",
      book
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to get book",
      error: error.message
    });
  }
}

async function getBooksByCategory(req, res) {
  try {
    const books = await Book.find({
      category: req.params.category
    });

    res.status(200).json({
      message: "Books by category retrieved successfully",
      books
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to get books by category",
      error: error.message
    });
  }
}


async function updateBook(req, res) {
  try {
    const book = await Book.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        returnDocument: "after",
        runValidators: true
      }
    );

    if (!book) {
      return res.status(404).json({
        message: "Book not found"
      });
    }

    res.status(200).json({
      message: "Book updated successfully",
      book
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to update book",
      error: error.message
    });
  }
}

// Delete book
async function deleteBook(req, res) {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);

    if (!book) {
      return res.status(404).json({
        message: "Book not found"
      });
    }

    res.status(200).json({
      message: "Book deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to delete book",
      error: error.message
    });
  }
}


async function decreaseBookStock(req, res) {
  try {
    const { quantity } = req.body;

    if (!Number.isInteger(quantity) || quantity <= 0) {
      return res.status(400).json({
        message: "Invalid quantity",
      });
    }

    const book = await Book.findOneAndUpdate(
      {
        _id: req.params.id,
        stock: { $gte: quantity },
      },
      {
        $inc: { stock: -quantity },
      },
      {
        new: true,
      }
    );

    if (!book) {
      const existingBook = await Book.findById(req.params.id);

      if (!existingBook) {
        return res.status(404).json({
          message: "Book not found",
        });
      }

      return res.status(400).json({
        message: "Not enough stock",
      });
    }

    res.status(200).json({
      message: "Book stock decreased successfully",
      book,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
}


async function increaseBookStock(req, res) {
  try {
    const { quantity } = req.body;

    if (!Number.isInteger(quantity) || quantity <= 0) {
      return res.status(400).json({
        message: "Invalid quantity",
      });
    }

    const book = await Book.findByIdAndUpdate(
      req.params.id,
      {
        $inc: { stock: quantity },
      },
      {
        new: true,
      }
    );

    if (!book) {
      return res.status(404).json({
        message: "Book not found",
      });
    }

    res.status(200).json({
      message: "Book stock increased successfully",
      book,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
}





export {
  createBook,
  getBooks,
  getBookById,
  getBooksByCategory,
  updateBook,
  deleteBook,
  decreaseBookStock,
  increaseBookStock
};
