
import { test, before, after } from "node:test";
import assert from "node:assert";
import { createServer } from "node:http";
import request from "supertest";

let app;
let bookServer;
let orderServer;
let userServer;

let bookPort;
let orderPort;
let userPort;

function createMockServer(service) {
  return createServer((req, res) => {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({
      service,
      url: req.url,
      method: req.method
    }));
  });
}

function startServer(server) {
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      resolve(server.address().port);
    });
  });
}

function stopServer(server) {
  return new Promise((resolve, reject) => {
    server.close((error) => {
      if (error) reject(error);
      else resolve();
    });
  });
}

before(async () => {
  bookServer = createMockServer("book-service");
  orderServer = createMockServer("order-service");
  userServer = createMockServer("user-service");

  bookPort = await startServer(bookServer);
  orderPort = await startServer(orderServer);
  userPort = await startServer(userServer);

  process.env.BOOK_SERVICE_URL = `http://127.0.0.1:${bookPort}`;
  process.env.ORDER_SERVICE_URL = `http://127.0.0.1:${orderPort}`;
  process.env.USER_SERVICE_URL = `http://127.0.0.1:${userPort}`;

  const gateway = await import("../src/app.js");
  app = gateway.default;
});

after(async () => {
  await stopServer(bookServer);
  await stopServer(orderServer);
  await stopServer(userServer);
});

test("GET / should return gateway health message", async () => {
  const response = await request(app).get("/");

  assert.equal(response.status, 200);
  assert.equal(response.body.message, "API Gateway is running");
});

test("GET /api/books should forward request to Book Service", async () => {
  const response = await request(app).get("/api/books");

  assert.equal(response.status, 200);
  assert.equal(response.body.service, "book-service");
  assert.equal(response.body.url, "/api/books/");
});

test("GET /api/orders should forward request to Order Service", async () => {
  const response = await request(app).get("/api/orders");

  assert.equal(response.status, 200);
  assert.equal(response.body.service, "order-service");
  assert.equal(response.body.url, "/api/orders/");
});

test("GET /api/auth should forward request to User Service", async () => {
  const response = await request(app).get("/api/auth");

  assert.equal(response.status, 200);
  assert.equal(response.body.service, "user-service");
  assert.equal(response.body.url, "/api/auth/");
});

test("GET /api/cart should forward request to Order Service", async () => {
  const response = await request(app).get("/api/cart");

  assert.equal(response.status, 200);
  assert.equal(response.body.service, "order-service");
  assert.equal(response.body.url, "/api/cart/");
});
