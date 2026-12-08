
import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import connectDB from "../config/database.js";
import User from "../models/User.js";

async function resetAdminPassword() {
  try {
    await connectDB();

    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
      throw new Error("ADMIN_EMAIL or ADMIN_PASSWORD is missing.");
    }

    if (password.length < 8 || password.length > 72) {
      throw new Error("Password must be between 8 and 72 characters.");
    }

    const admin = await User.findOne({
      email,
      role: "admin"
    });

    if (!admin) {
      throw new Error("Admin account was not found.");
    }

    admin.password = await bcrypt.hash(password, 12);
    await admin.save();

    console.log("Admin password reset successfully!");
  } catch (error) {
    console.error("Password reset failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

resetAdminPassword();
