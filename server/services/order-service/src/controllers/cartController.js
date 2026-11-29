
import Cart from "../models/Cart.js";

async function getCart(req, res) {
  try {
    const { customerId } = req.params;

    let cart = await Cart.findOne({ customerId });

    if (!cart) {
      cart = await Cart.create({
        customerId,
        items: [],
      });
    }

    res.status(200).json({
      success: true,
      data: cart,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
}

async function addToCart(req, res) {
  try {
    const { customerId, bookId, quantity } = req.body;

    if (!customerId || !bookId || !Number.isInteger(quantity) || quantity <= 0) {
      return res.status(400).json({
        message: "Customer ID, book ID, and valid quantity are required",
      });
    }

    const response = await fetch(
      `${process.env.BOOK_SERVICE_URL}/api/books/${bookId}`
    );

    if (!response.ok) {
      return res.status(response.status === 404 ? 404 : 503).json({
        message: response.status === 404
          ? "Book not found"
          : "Book Service is unavailable",
      });
    }

    const data = await response.json();
    const book = data.book;

    if (!book || !book._id) {
      return res.status(500).json({
        message: "Invalid book data from Book Service",
      });
    }

    if (book.stock < quantity) {
      return res.status(400).json({
        message: "Not enough book stock",
      });
    }

    let cart = await Cart.findOne({ customerId });

    if (!cart) {
      cart = await Cart.create({
        customerId,
        items: [],
      });
    }

    const existingItem = cart.items.find(
      (item) => item.bookId === bookId
    );

    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity;

      if (book.stock < newQuantity) {
        return res.status(400).json({
          message: "Not enough book stock",
        });
      }

      existingItem.quantity = newQuantity;
    } else {
      cart.items.push({
        bookId: book._id,
        bookName: book.title,
        price: book.price,
        image: book.image,
        quantity,
      });
    }

    await cart.save();

    res.status(200).json({
      success: true,
      message: "Book added to cart successfully",
      data: cart,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
}

async function updateCartItem(req, res) {
  try {
    const { customerId, quantity } = req.body;
    const { itemId } = req.params;

    if (!Number.isInteger(quantity) || quantity <= 0) {
      return res.status(400).json({
        message: "Invalid quantity",
      });
    }

    const cart = await Cart.findOne({ customerId });

    if (!cart) {
      return res.status(404).json({
        message: "Cart not found",
      });
    }

    const item = cart.items.id(itemId);

    if (!item) {
      return res.status(404).json({
        message: "Cart item not found",
      });
    }

    const response = await fetch(
      `${process.env.BOOK_SERVICE_URL}/api/books/${item.bookId}`
    );

    if (!response.ok) {
      return res.status(response.status === 404 ? 404 : 503).json({
        message: "Unable to retrieve book information",
      });
    }

    const data = await response.json();
    const book = data.book;

    if (!book || book.stock < quantity) {
      return res.status(400).json({
        message: "Not enough book stock",
      });
    }

    item.quantity = quantity;
    await cart.save();

    res.status(200).json({
      success: true,
      message: "Cart item updated successfully",
      data: cart,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
}

async function removeCartItem(req, res) {
  try {
    const { customerId } = req.body;
    const { itemId } = req.params;

    const cart = await Cart.findOne({ customerId });

    if (!cart) {
      return res.status(404).json({
        message: "Cart not found",
      });
    }

    const item = cart.items.id(itemId);

    if (!item) {
      return res.status(404).json({
        message: "Cart item not found",
      });
    }

    item.deleteOne();
    await cart.save();

    res.status(200).json({
      success: true,
      message: "Book removed from cart successfully",
      data: cart,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
}

export {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
};
