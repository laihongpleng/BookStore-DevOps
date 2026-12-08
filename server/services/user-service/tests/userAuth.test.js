import { before, after, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../src/models/User.js";

process.env.JWT_SECRET = "test-access-secret";
process.env.JWT_REFRESH_SECRET = "test-refresh-secret";

const { default: app } = await import("../src/app.js");

let mongoServer;

before(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  await User.init(); // make sure the unique email index exists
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
      password: "password123",
    });

  assert.equal(response.status, 201);
  assert.equal(response.body.message, "User registered successfully");
  assert.equal(response.body.user.email, "test@example.com");
  assert.equal(response.body.user.password, undefined);
});

test("Reject registration when required fields are missing", async () => {
  const response = await request(app)
    .post("/api/auth/register")
    .send({ name: "Test User" });

  assert.equal(response.status, 400);
});

test("Reject registration with an existing email", async () => {
  await User.create({
    name: "First User",
    email: "test@example.com",
    password: "password123",
  });

  const response = await request(app)
    .post("/api/auth/register")
    .send({
      name: "Second User",
      email: "test@example.com",
      password: "password123",
    });

  assert.equal(response.status, 409);
});

test("Reject a password that is too short", async () => {
  const response = await request(app)
    .post("/api/auth/register")
    .send({ name: "Test User", email: "test@example.com", password: "short" });

  assert.equal(response.status, 400);
});

test("Reject an invalid email address", async () => {
  const response = await request(app)
    .post("/api/auth/register")
    .send({ name: "Test User", email: "not-an-email", password: "password123" });

  assert.equal(response.status, 400);
});


test("Login successfully with correct credentials", async () => {
  const hashedPassword = await bcrypt.hash("password123", 10);

  await User.create({
    name: "Test User",
    email: "test@example.com",
    password: hashedPassword,
  });

  const response = await request(app)
    .post("/api/auth/login")
    .send({ email: "test@example.com", password: "password123" });

  assert.equal(response.status, 200);
  assert.equal(response.body.message, "Login successful");
  assert.ok(response.body.token);
});

test("Login sets a refresh token cookie", async () => {
  const hashedPassword = await bcrypt.hash("password123", 10);

  await User.create({
    name: "Test User",
    email: "test@example.com",
    password: hashedPassword,
  });

  const response = await request(app)
    .post("/api/auth/login")
    .send({ email: "test@example.com", password: "password123" });

  assert.ok(response.headers["set-cookie"]?.[0].startsWith("refreshToken="));
});

test("Reject login with an incorrect password", async () => {
  const hashedPassword = await bcrypt.hash("password123", 10);

  await User.create({
    name: "Test User",
    email: "test@example.com",
    password: hashedPassword,
  });

  const response = await request(app)
    .post("/api/auth/login")
    .send({ email: "test@example.com", password: "wrongpassword" });

  assert.equal(response.status, 401);
});

test("Reject login for an unknown email", async () => {
  const response = await request(app)
    .post("/api/auth/login")
    .send({ email: "nobody@example.com", password: "password123" });

  assert.equal(response.status, 401);
});

test("Reject NoSQL injection in login email", async () => {
  const response = await request(app)
    .post("/api/auth/login")
    .send({ email: { $ne: null }, password: "password123" });

  assert.equal(response.status, 400);
});


test("Reject profile access without a token", async () => {
  const response = await request(app).get("/api/auth/profile");

  assert.equal(response.status, 401);
});

test("Reject profile access with an invalid token", async () => {
  const response = await request(app)
    .get("/api/auth/profile")
    .set("Authorization", "Bearer not-a-real-token");

  assert.equal(response.status, 401);
});

test("Retrieve profile with a valid token", async () => {
  const user = await User.create({
    name: "Test User",
    email: "test@example.com",
    password: "password123",
  });

  const token = jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET
  );

  const response = await request(app)
    .get("/api/auth/profile")
    .set("Authorization", `Bearer ${token}`);

  assert.equal(response.status, 200);
  assert.equal(response.body.user.email, "test@example.com");
  assert.equal(response.body.user.password, undefined);
});