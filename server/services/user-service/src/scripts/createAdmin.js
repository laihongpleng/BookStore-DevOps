
import "dotenv/config";

import bcrypt from "bcryptjs";
import connectDB from "../config/database.js";
import User from "../models/User.js";

async function createAdmin() {
  try {
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
      throw new Error(
        "ADMIN_EMAIL and ADMIN_PASSWORD must be set in the User Service .env"
      );
    }

    if (password.length < 8 || password.length > 72) {
      throw new Error("Admin password must be between 8 and 72 characters.");
    }

    await connectDB();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      if (existingUser.role === "admin") {
        console.log("Admin account already exists.");
      } else {
        console.log(
          "This email belongs to a regular user. Choose a different admin email."
        );
      }

      process.exitCode = 0;
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await User.create({
      name: "Administrator",
      email,
      password: hashedPassword,
      role: "admin"
    });

    console.log("Admin account created successfully!");
    process.exitCode = 0;
  } catch (error) {
    console.error("Admin creation failed:", error.message);
    process.exitCode = 1;
  } finally {
    // Close the MongoDB connection after the script finishes.
    const mongoose = await import("mongoose");
    await mongoose.default.disconnect();
  }
}

createAdmin();
