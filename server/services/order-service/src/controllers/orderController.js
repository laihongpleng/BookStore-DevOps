
import Order from "../models/Order.js";

export const createOrder = async (req, res) => {
  try {
    const { customerId, items } = req.body;

    if (!customerId || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        message: "Customer ID and order items are required",
      });
    }

    const orderItems = [];

    for (const item of items) {
      if (
        !item.bookId ||
        !Number.isInteger(item.quantity) ||
        item.quantity <= 0
      ) {
        return res.status(400).json({
          message: "Invalid order item",
        });
      }

      const response = await fetch(
        `${process.env.BOOK_SERVICE_URL}/api/books/${item.bookId}`
      );

      if (response.status === 404) {
        return res.status(404).json({
          message: `Book ${item.bookId} not found`,
        });
      }

      if (!response.ok) {
        return res.status(503).json({
          message: "Book Service is unavailable",
        });
      }

      const data = await response.json();
      const book = data.book;

      if (!book || !book._id || typeof book.price !== "number") {
        return res.status(500).json({
          message: "Invalid book data from Book Service",
        });
      }

      if (book.stock < item.quantity) {
        return res.status(400).json({
          message: `Not enough stock for ${book.title}`,
        });
      }

      orderItems.push({
        bookId: book._id,
        bookName: book.title,
        quantity: item.quantity,
        price: book.price,
      });
    }

    const totalPrice = orderItems.reduce((total, item) => {
      return total + item.price * item.quantity;
    }, 0);

    const newOrder = await Order.create({
      customerId,
      items: orderItems,
      totalPrice,
    });

    for (const item of orderItems) {
      const response = await fetch(
        `${process.env.BOOK_SERVICE_URL}/api/books/${item.bookId}/stock`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            quantity: item.quantity,
          }),
        }
      );

      if (!response.ok) {
        await Order.findByIdAndDelete(newOrder._id);

        return res.status(400).json({
          message: "Failed to update book stock. Order was cancelled.",
        });
      }
    }

    res.status(201).json({
      message: "Order created successfully",
      order: newOrder,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};


export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find();

    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    res.status(200).json(order);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};


export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    res.status(200).json({
      message: "Order status updated successfully",
      order,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    if (order.status === "cancelled") {
      return res.status(400).json({
        message: "Order is already cancelled",
      });
    }

    if (order.status === "completed") {
      return res.status(400).json({
        message: "Completed orders cannot be cancelled",
      });
    }

    for (const item of order.items) {
      const response = await fetch(
        `${process.env.BOOK_SERVICE_URL}/api/books/${item.bookId}/stock/increase`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            quantity: item.quantity,
          }),
        }
      );

      if (!response.ok) {
        return res.status(503).json({
          message: "Failed to restore book stock. Order was not cancelled.",
        });
      }
    }

    order.status = "cancelled";
    await order.save();

    res.status(200).json({
      message: "Order cancelled and book stock restored successfully",
      order,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};


export const getOrdersByCustomer = async (req, res) => {
  try {
    const orders = await Order.find({
      customerId: req.params.customerId,
    });

    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};


