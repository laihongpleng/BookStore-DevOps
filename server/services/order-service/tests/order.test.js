
import { before, after, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";
import Cart from "../src/models/Cart.js";
import Order from "../src/models/Order.js";
import app from "../src/app.js";

let mongoServer;
let fetchMock;

process.env.BOOK_SERVICE_URL = "http://book-service";

const book = {
  _id: "book-123",
  title: "Test Book",
  price: 12,
  image: "test.jpg",
  stock: 10
};

function mockResponse(data, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => data
  };
}

before(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

after(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  await Cart.deleteMany({});
  await Order.deleteMany({});

  fetchMock = async (url, options = {}) => {
    if (url.endsWith("/stock") || url.endsWith("/stock/increase")) {
      return mockResponse({ success: true });
    }

    return mockResponse({ book });
  };

  global.fetch = (...args) => fetchMock(...args);
});

test("GET / should return Order Service message", async () => {
  const response = await request(app).get("/");

  assert.equal(response.status, 200);
  assert.equal(response.text, "Order Service is running!");
});

test("GET /api/cart/:customerId should create and return an empty cart", async () => {
  const response = await request(app).get("/api/cart/customer-1");

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.data.customerId, "customer-1");
  assert.equal(response.body.data.items.length, 0);
});

test("POST /api/cart/add should reject invalid input", async () => {
  const response = await request(app)
    .post("/api/cart/add")
    .send({
      customerId: "customer-1",
      bookId: "book-123",
      quantity: 0
    });

  assert.equal(response.status, 400);
});

test("POST /api/cart/add should add a book to cart", async () => {
  const response = await request(app)
    .post("/api/cart/add")
    .send({
      customerId: "customer-1",
      bookId: "book-123",
      quantity: 2
    });

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.data.items.length, 1);
  assert.equal(response.body.data.items[0].bookName, "Test Book");
  assert.equal(response.body.data.items[0].quantity, 2);
});

test("POST /api/cart/add should reject a book that does not exist", async () => {
  fetchMock = async () => mockResponse({}, 404);

  const response = await request(app)
    .post("/api/cart/add")
    .send({
      customerId: "customer-1",
      bookId: "unknown-book",
      quantity: 1
    });

  assert.equal(response.status, 404);
  assert.equal(response.body.message, "Book not found");
});

test("POST /api/cart/add should reject quantity greater than stock", async () => {
  const response = await request(app)
    .post("/api/cart/add")
    .send({
      customerId: "customer-1",
      bookId: "book-123",
      quantity: 20
    });

  assert.equal(response.status, 400);
  assert.equal(response.body.message, "Not enough book stock");
});

test("PUT /api/cart/items/:itemId should update cart quantity", async () => {
  const cart = await Cart.create({
    customerId: "customer-1",
    items: [{
      bookId: "book-123",
      bookName: "Test Book",
      price: 12,
      quantity: 1
    }]
  });

  const itemId = cart.items[0]._id.toString();

  const response = await request(app)
    .put(`/api/cart/items/${itemId}`)
    .send({
      customerId: "customer-1",
      quantity: 3
    });

  assert.equal(response.status, 200);
  assert.equal(response.body.data.items[0].quantity, 3);
});

test("PUT /api/cart/items/:itemId should reject invalid quantity", async () => {
  const response = await request(app)
    .put("/api/cart/items/507f1f77bcf86cd799439011")
    .send({
      customerId: "customer-1",
      quantity: 0
    });

  assert.equal(response.status, 400);
});

test("DELETE /api/cart/items/:itemId should remove a cart item", async () => {
  const cart = await Cart.create({
    customerId: "customer-1",
    items: [{
      bookId: "book-123",
      bookName: "Test Book",
      price: 12,
      quantity: 1
    }]
  });

  const itemId = cart.items[0]._id.toString();

  const response = await request(app)
    .delete(`/api/cart/items/${itemId}`)
    .send({ customerId: "customer-1" });

  assert.equal(response.status, 200);
  assert.equal(response.body.data.items.length, 0);
});

test("POST /api/orders should reject empty order items", async () => {
  const response = await request(app)
    .post("/api/orders")
    .send({
      customerId: "customer-1",
      items: []
    });

  assert.equal(response.status, 400);
});

test("POST /api/orders should create an order and decrease stock", async () => {
  const response = await request(app)
    .post("/api/orders")
    .send({
      customerId: "customer-1",
      items: [{
        bookId: "book-123",
        quantity: 2
      }]
    });

  assert.equal(response.status, 201);
  assert.equal(response.body.order.customerId, "customer-1");
  assert.equal(response.body.order.totalPrice, 24);
  assert.equal(response.body.order.status, "pending");
  assert.equal(response.body.order.items[0].quantity, 2);
});

test("POST /api/orders should reject an order with insufficient stock", async () => {
  const response = await request(app)
    .post("/api/orders")
    .send({
      customerId: "customer-1",
      items: [{
        bookId: "book-123",
        quantity: 20
      }]
    });

  assert.equal(response.status, 400);
  assert.match(response.body.message, /Not enough stock/);
});

test("GET /api/orders should return all orders", async () => {
  await Order.create({
    customerId: "customer-1",
    items: [{
      bookId: "book-123",
      bookName: "Test Book",
      quantity: 1,
      price: 12
    }],
    totalPrice: 12
  });

  const response = await request(app).get("/api/orders");

  assert.equal(response.status, 200);
  assert.equal(response.body.length, 1);
});

test("GET /api/orders/:id should return an order", async () => {
  const order = await Order.create({
    customerId: "customer-1",
    items: [{
      bookId: "book-123",
      bookName: "Test Book",
      quantity: 1,
      price: 12
    }],
    totalPrice: 12
  });

  const response = await request(app).get(`/api/orders/${order._id}`);

  assert.equal(response.status, 200);
  assert.equal(response.body.customerId, "customer-1");
});

test("GET /api/orders/customer/:customerId should return customer orders", async () => {
  await Order.create({
    customerId: "customer-1",
    items: [{
      bookId: "book-123",
      bookName: "Test Book",
      quantity: 1,
      price: 12
    }],
    totalPrice: 12
  });

  const response = await request(app)
    .get("/api/orders/customer/customer-1");

  assert.equal(response.status, 200);
  assert.equal(response.body.length, 1);
});

test("PUT /api/orders/:id/status should update order status", async () => {
  const order = await Order.create({
    customerId: "customer-1",
    items: [{
      bookId: "book-123",
      bookName: "Test Book",
      quantity: 1,
      price: 12
    }],
    totalPrice: 12
  });

  const response = await request(app)
    .put(`/api/orders/${order._id}/status`)
    .send({ status: "processing" });

  assert.equal(response.status, 200);
  assert.equal(response.body.order.status, "processing");
});

test("PUT /api/orders/:id/cancel should cancel order and restore stock", async () => {
  const order = await Order.create({
    customerId: "customer-1",
    items: [{
      bookId: "book-123",
      bookName: "Test Book",
      quantity: 2,
      price: 12
    }],
    totalPrice: 24
  });

  const response = await request(app)
    .put(`/api/orders/${order._id}/cancel`);

  assert.equal(response.status, 200);
  assert.equal(response.body.order.status, "cancelled");
});

test("PUT /api/orders/:id/cancel should reject completed orders", async () => {
  const order = await Order.create({
    customerId: "customer-1",
    items: [{
      bookId: "book-123",
      bookName: "Test Book",
      quantity: 1,
      price: 12
    }],
    totalPrice: 12,
    status: "completed"
  });

  const response = await request(app)
    .put(`/api/orders/${order._id}/cancel`);

  assert.equal(response.status, 400);
  assert.equal(
    response.body.message,
    "Completed orders cannot be cancelled"
  );
});
