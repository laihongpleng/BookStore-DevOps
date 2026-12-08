
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Admin login
export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "Email and password are required."
      });
    }

    const admin = await User.findOne({
      email: email.trim().toLowerCase(),
      role: "admin"
    });

    if (!admin) {
      return res.status(401).json({
        message: "Invalid admin email or password."
      });
    }

    const passwordMatch = await bcrypt.compare(
      password,
      admin.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        message: "Invalid admin email or password."
      });
    }

    const token = jwt.sign(
      {
        id: admin._id.toString(),
        role: admin.role
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "15m"
      }
    );

    return res.status(200).json({
      message: "Admin login successful.",
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role
      }
    });
  } catch (error) {
    console.error("Admin login error:", error);

    return res.status(500).json({
      message: "Admin login failed. Please try again."
    });
  }
};

// Get current Admin profile
export const getAdminProfile = async (req, res) => {
  try {
    const admin = await User.findById(req.admin.id).select("-password");

    if (!admin || admin.role !== "admin") {
      return res.status(404).json({
        message: "Admin account not found."
      });
    }

    return res.status(200).json({ admin });
  } catch (error) {
    console.error("Admin profile error:", error);

    return res.status(500).json({
      message: "Failed to retrieve Admin profile."
    });
  }
};

// Dashboard statistics
export const getAdminDashboard = async (req, res) => {
  try {
    const bookServiceUrl = process.env.BOOK_SERVICE_URL;
    const orderServiceUrl = process.env.ORDER_SERVICE_URL;

    if (!bookServiceUrl || !orderServiceUrl) {
      return res.status(500).json({
        message: "Book Service or Order Service URL is not configured."
      });
    }

    // Get books from Book Service
    const booksResponse = await fetch(
      `${bookServiceUrl}/api/books`
    );

    if (!booksResponse.ok) {
      throw new Error("Could not retrieve books from Book Service.");
    }

    const booksData = await booksResponse.json();
    const books = booksData.books || [];

    // Get orders from Order Service
    const ordersResponse = await fetch(
      `${orderServiceUrl}/api/orders`
    );

    if (!ordersResponse.ok) {
      throw new Error("Could not retrieve orders from Order Service.");
    }

    const ordersData = await ordersResponse.json();
    const orders = Array.isArray(ordersData) ? ordersData : [];

    // Count registered customers only
    const totalUsers = await User.countDocuments({
      role: "user"
    });

    // Count completed orders for revenue
    const completedOrders = orders.filter(
      (order) => order.status === "completed"
    );

    const totalRevenue = completedOrders.reduce(
      (total, order) => total + Number(order.totalPrice || 0),
      0
    );

    // Most recent orders first
    const recentOrders = [...orders]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      )
      .slice(0, 5);

    return res.status(200).json({
      stats: {
        totalBooks: books.length,
        totalUsers,
        totalOrders: orders.length,
        totalRevenue
      },
      recentOrders
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);

    return res.status(503).json({
      message: error.message || "Unable to load dashboard."
    });
  }
};
