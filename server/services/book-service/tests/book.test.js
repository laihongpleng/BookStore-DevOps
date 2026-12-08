
import { before, after, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";
import jwt from "jsonwebtoken";
import Book from "../src/models/Book.js";
import app from "../src/app.js";

let mongoServer;

process.env.JWT_SECRET = "test_secret_key";

const adminToken = jwt.sign(
  {
    id: "admin123",
    role: "admin"
  },
  process.env.JWT_SECRET
);

const customerToken = jwt.sign(
  {
    id: "customer123",
    role: "customer"
  },
  process.env.JWT_SECRET
);

const invalidToken = "invalid_token";

const bookData = {
  title: "Test Book",
  author: "Test Author",
  description: "A book for automated testing",
  price: 15.99,
  category: "Fantasy",
  image: "test.jpg",
  stock: 20
};

before(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

after(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  await Book.deleteMany({});
});

test("Book service is running", async () => {
  const response = await request(app).get("/");

  assert.equal(response.status, 200);
  assert.equal(response.body.message, "Book Service is running!");
});

test("Retrieve all books successfully", async () => {
  await Book.create(bookData);

  const response = await request(app)
    .get("/api/books");

  assert.equal(response.status, 200);
  assert.equal(response.body.message, "Books retrieved successfully");
  assert.equal(response.body.books.length, 1);
  assert.equal(response.body.books[0].title, "Test Book");
});

test("Retrieve books created after a valid date", async () => {
  await Book.create(bookData);

  const response = await request(app)
    .get("/api/books?createdAfter=2000-01-01");

  assert.equal(response.status, 200);
  assert.equal(response.body.books.length, 1);
});

test("Reject retrieving books with an invalid date", async () => {
  const response = await request(app)
    .get("/api/books?createdAfter=invalid-date");

  assert.equal(response.status, 400);
  assert.equal(response.body.message, "Invalid createdAfter date");
});

test("Retrieve a book by ID successfully", async () => {
  const book = await Book.create(bookData);

  const response = await request(app)
    .get(`/api/books/${book._id}`);

  assert.equal(response.status, 200);
  assert.equal(response.body.book.title, "Test Book");
});

test("Return 404 when retrieving a nonexistent book", async () => {
  const id = new mongoose.Types.ObjectId();

  const response = await request(app)
    .get(`/api/books/${id}`);

  assert.equal(response.status, 404);
  assert.equal(response.body.message, "Book not found");
});

test("Retrieve books by category successfully", async () => {
  await Book.create([
    bookData,
    {
      ...bookData,
      title: "Romance Book",
      category: "Romance"
    }
  ]);

  const response = await request(app)
    .get("/api/books/category/Fantasy");

  assert.equal(response.status, 200);
  assert.equal(response.body.books.length, 1);
  assert.equal(response.body.books[0].category, "Fantasy");
});

test("Return an empty list when category has no books", async () => {
  const response = await request(app)
    .get("/api/books/category/Science");

  assert.equal(response.status, 200);
  assert.equal(response.body.books.length, 0);
});

test("Create a book successfully as admin", async () => {
  const response = await request(app)
    .post("/api/books")
    .set("Authorization", `Bearer ${adminToken}`)
    .send(bookData);

  assert.equal(response.status, 201);
  assert.equal(response.body.message, "Book created successfully");
  assert.equal(response.body.book.title, "Test Book");
});

test("Reject creating a book without a token", async () => {
  const response = await request(app)
    .post("/api/books")
    .send(bookData);

  assert.equal(response.status, 401);
});

test("Reject creating a book with an invalid token", async () => {
  const response = await request(app)
    .post("/api/books")
    .set("Authorization", `Bearer ${invalidToken}`)
    .send(bookData);

  assert.equal(response.status, 401);
});

test("Reject creating a book as a customer", async () => {
  const response = await request(app)
    .post("/api/books")
    .set("Authorization", `Bearer ${customerToken}`)
    .send(bookData);

  assert.equal(response.status, 403);
});

test("Update a book successfully as admin", async () => {
  const book = await Book.create(bookData);

  const response = await request(app)
    .put(`/api/books/${book._id}`)
    .set("Authorization", `Bearer ${adminToken}`)
    .send({
      title: "Updated Book",
      price: 20
    });

  assert.equal(response.status, 200);
  assert.equal(response.body.book.title, "Updated Book");
  assert.equal(response.body.book.price, 20);
});

test("Reject updating a book without a token", async () => {
  const book = await Book.create(bookData);

  const response = await request(app)
    .put(`/api/books/${book._id}`)
    .send({
      title: "Updated Book"
    });

  assert.equal(response.status, 401);
});

test("Reject updating a book as a customer", async () => {
  const book = await Book.create(bookData);

  const response = await request(app)
    .put(`/api/books/${book._id}`)
    .set("Authorization", `Bearer ${customerToken}`)
    .send({
      title: "Updated Book"
    });

  assert.equal(response.status, 403);
});

test("Return 404 when updating a nonexistent book", async () => {
  const id = new mongoose.Types.ObjectId();

  const response = await request(app)
    .put(`/api/books/${id}`)
    .set("Authorization", `Bearer ${adminToken}`)
    .send({
      title: "Updated Book"
    });

  assert.equal(response.status, 404);
});

test("Delete a book successfully as admin", async () => {
  const book = await Book.create(bookData);

  const response = await request(app)
    .delete(`/api/books/${book._id}`)
    .set("Authorization", `Bearer ${adminToken}`);

  assert.equal(response.status, 200);
  assert.equal(response.body.message, "Book deleted successfully");

  const deletedBook = await Book.findById(book._id);

  assert.equal(deletedBook, null);
});

test("Reject deleting a book without a token", async () => {
  const book = await Book.create(bookData);

  const response = await request(app)
    .delete(`/api/books/${book._id}`);

  assert.equal(response.status, 401);
});

test("Reject deleting a book as a customer", async () => {
  const book = await Book.create(bookData);

  const response = await request(app)
    .delete(`/api/books/${book._id}`)
    .set("Authorization", `Bearer ${customerToken}`);

  assert.equal(response.status, 403);
});

test("Return 404 when deleting a nonexistent book", async () => {
  const id = new mongoose.Types.ObjectId();

  const response = await request(app)
    .delete(`/api/books/${id}`)
    .set("Authorization", `Bearer ${adminToken}`);

  assert.equal(response.status, 404);
});

test("Decrease book stock successfully", async () => {
  const book = await Book.create(bookData);

  const response = await request(app)
    .patch(`/api/books/${book._id}/stock`)
    .send({
      quantity: 5
    });

  assert.equal(response.status, 200);
  assert.equal(response.body.book.stock, 15);
});

test("Reject decreasing stock with an invalid quantity", async () => {
  const book = await Book.create(bookData);

  const response = await request(app)
    .patch(`/api/books/${book._id}/stock`)
    .send({
      quantity: -5
    });

  assert.equal(response.status, 400);
  assert.equal(response.body.message, "Invalid quantity");
});

test("Reject decreasing stock with a decimal quantity", async () => {
  const book = await Book.create(bookData);

  const response = await request(app)
    .patch(`/api/books/${book._id}/stock`)
    .send({
      quantity: 2.5
    });

  assert.equal(response.status, 400);
});

test("Reject decreasing stock when there is insufficient stock", async () => {
  const book = await Book.create(bookData);

  const response = await request(app)
    .patch(`/api/books/${book._id}/stock`)
    .send({
      quantity: 30
    });

  assert.equal(response.status, 400);
  assert.equal(response.body.message, "Not enough stock");
});

test("Return 404 when decreasing stock for a nonexistent book", async () => {
  const id = new mongoose.Types.ObjectId();

  const response = await request(app)
    .patch(`/api/books/${id}/stock`)
    .send({
      quantity: 5
    });

  assert.equal(response.status, 404);
});

test("Increase book stock successfully", async () => {
  const book = await Book.create(bookData);

  const response = await request(app)
    .patch(`/api/books/${book._id}/stock/increase`)
    .send({
      quantity: 10
    });

  assert.equal(response.status, 200);
  assert.equal(response.body.book.stock, 30);
});

test("Reject increasing stock with an invalid quantity", async () => {
  const book = await Book.create(bookData);

  const response = await request(app)
    .patch(`/api/books/${book._id}/stock/increase`)
    .send({
      quantity: 0
    });

  assert.equal(response.status, 400);
  assert.equal(response.body.message, "Invalid quantity");
});

test("Return 404 when increasing stock for a nonexistent book", async () => {
  const id = new mongoose.Types.ObjectId();

  const response = await request(app)
    .patch(`/api/books/${id}/stock/increase`)
    .send({
      quantity: 5
    });

  assert.equal(response.status, 404);
});
