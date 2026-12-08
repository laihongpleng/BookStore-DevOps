
import "dotenv/config";

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const { JWT_SECRET, JWT_REFRESH_SECRET, NODE_ENV } = process.env;

// Check required environment variables
if (!JWT_SECRET || !JWT_REFRESH_SECRET) {
  throw new Error(
    "JWT_SECRET and JWT_REFRESH_SECRET must be set. Check your User Service .env file."
  );
}

const BCRYPT_ROUNDS = 12;
const ACCESS_TTL = "15m";
const REFRESH_TTL = "7d";
const REFRESH_COOKIE_MS = 7 * 24 * 60 * 60 * 1000;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const DUMMY_HASH = bcrypt.hashSync(
  "not-a-real-password",
  BCRYPT_ROUNDS
);

const isNonEmptyString = (value) =>
  typeof value === "string" && value.trim().length > 0;

const normalizeEmail = (email) =>
  email.trim().toLowerCase();

// ---------- JWT Functions ----------

const signAccessToken = (user) =>
  jwt.sign(
    { id: user._id, role: user.role },
    JWT_SECRET,
    { expiresIn: ACCESS_TTL }
  );

const signRefreshToken = (user) =>
  jwt.sign(
    { id: user._id },
    JWT_REFRESH_SECRET,
    { expiresIn: REFRESH_TTL }
  );

// ---------- Cookie Function ----------

const setRefreshCookie = (res, token) => {
  res.cookie("refreshToken", token, {
    httpOnly: true,
    secure: NODE_ENV === "production",
    sameSite: "strict",
    path: "/api/auth",
    maxAge: REFRESH_COOKIE_MS,
  });
};

// ---------- Public User Data ----------

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

// ---------- Error Handler ----------

const serverError = (res, label, error) => {
  console.error(`${label}:`, error);

  return res.status(500).json({
    message: `${label}. Please try again later.`,
  });
};

// ---------- Register ----------

async function register(req, res) {
  try {
    const { name, email, password } = req.body;

    if (
      ![name, email, password].every(isNonEmptyString)
    ) {
      return res.status(400).json({
        message: "Name, email and password are required",
      });
    }

    const cleanEmail = normalizeEmail(email);

    if (!EMAIL_REGEX.test(cleanEmail)) {
      return res.status(400).json({
        message: "Invalid email address",
      });
    }

    if (password.length < 8 || password.length > 72) {
      return res.status(400).json({
        message: "Password must be between 8 and 72 characters",
      });
    }

    const hashedPassword = await bcrypt.hash(
      password,
      BCRYPT_ROUNDS
    );

    const newUser = await User.create({
      name: name.trim(),
      email: cleanEmail,
      password: hashedPassword,
    });

    return res.status(201).json({
      message: "User registered successfully",
      user: publicUser(newUser),
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    return serverError(res, "Registration failed", error);
  }
}

// ---------- Login ----------

async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (
      !isNonEmptyString(email) ||
      !isNonEmptyString(password)
    ) {
      return res.status(400).json({
        message: "Please provide email and password",
      });
    }

    const user = await User.findOne({
      email: normalizeEmail(email),
    }).select("+password");

    const isMatch = await bcrypt.compare(
      password,
      user?.password ?? DUMMY_HASH
    );

    if (!user || !isMatch) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    setRefreshCookie(
      res,
      signRefreshToken(user)
    );

    return res.status(200).json({
      message: "Login successful",
      token: signAccessToken(user),
      user: publicUser(user),
    });

  } catch (error) {
    return serverError(res, "Login failed", error);
  }
}

// ---------- Refresh Token ----------

async function refresh(req, res) {
  try {
    const token = req.cookies?.refreshToken;

    if (!token) {
      return res.status(401).json({
        message: "No refresh token",
      });
    }

    let payload;

    try {
      payload = jwt.verify(
        token,
        JWT_REFRESH_SECRET
      );
    } catch {
      return res.status(401).json({
        message: "Invalid or expired refresh token",
      });
    }

    const user = await User.findById(payload.id);

    if (!user) {
      return res.status(401).json({
        message: "User no longer exists",
      });
    }

    return res.status(200).json({
      token: signAccessToken(user),
    });

  } catch (error) {
    return serverError(res, "Token refresh failed", error);
  }
}

// ---------- Logout ----------

function logout(req, res) {
  res.clearCookie("refreshToken", {
    path: "/api/auth",
  });

  return res.status(200).json({
    message: "Logged out",
  });
}

// ---------- Get Profile ----------

async function getProfile(req, res) {
  try {
    const user = await User.findById(
      req.user.id
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      message: "Profile retrieved successfully",
      user,
    });

  } catch (error) {
    return serverError(res, "Failed to get profile", error);
  }
}

// ---------- Export Controllers ----------

export {
  register,
  login,
  refresh,
  logout,
  getProfile,
};
