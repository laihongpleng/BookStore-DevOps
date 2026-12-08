
import { before, after, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../src/models/User.js";
import app from "../src/app.js";

let mongoServer;

process.env.JWT_SECRET = "test_secret_key";

before(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

after(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  await User.deleteMany({});
});

test("Register a user successfully", async () => {
  const response = await request(app)
    .post("/api/auth/register")
    .send({
      name: "Test User",
      email: "test@example.com",
      password: "password123"
    });

  assert.equal(response.status, 201);
  assert.equal(response.body.message, "User registered successfully");
  assert.equal(response.body.user.email, "test@example.com");
});

test("Reject registration when required fields are missing", async () => {
  const response = await request(app)
    .post("/api/auth/register")
    .send({
      name: "Test User"
    });

  assert.equal(response.status, 400);
});

test("Reject registration with an existing email", async () => {
  await User.create({
    name: "First User",
    email: "test@example.com",
    password: "password123"
  });

  const response = await request(app)
    .post("/api/auth/register")
    .send({
      name: "Second User",
      email: "test@example.com",
      password: "password123"
    });

  assert.equal(response.status, 409);
});

test("Login successfully with correct credentials", async () => {
  const hashedPassword = await bcrypt.hash("password123", 10);

  await User.create({
    name: "Test User",
    email: "test@example.com",
    password: hashedPassword
  });

  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: "test@example.com",
      password: "password123"
    });

  assert.equal(response.status, 200);
  assert.equal(response.body.message, "Login successful");
  assert.ok(response.body.token);
});

test("Reject login with an incorrect password", async () => {
  const hashedPassword = await bcrypt.hash("password123", 10);

  await User.create({
    name: "Test User",
    email: "test@example.com",
    password: hashedPassword
  });

  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: "test@example.com",
      password: "wrongpassword"
    });

  assert.equal(response.status, 401);
});

test("Reject profile access without a token", async () => {
  const response = await request(app)
    .get("/api/auth/profile");

  assert.equal(response.status, 401);
});

test("Retrieve profile with a valid token", async () => {
  const user = await User.create({
    name: "Test User",
    email: "test@example.com",
    password: "password123"
  });

  const token = jwt.sign(
    {
      id: user._id,
      role: user.role
    },
    process.env.JWT_SECRET
  );

  const response = await request(app)
    .get("/api/auth/profile")
    .set("Authorization", `Bearer ${token}`);

  assert.equal(response.status, 200);
  assert.equal(response.body.user.email, "test@example.com");
  assert.equal(response.body.user.password, undefined);
});
