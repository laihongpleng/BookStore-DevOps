
# BookStore - DevOps Microservices Application

A BookStore web application built using a microservices architecture and DevOps practices. The application supports book browsing, user authentication, shopping cart management, and order processing.

## Project Overview

BookStore demonstrates how a web application can be developed and operated using independently deployable microservices and DevOps tools. The frontend communicates with backend services through an API Gateway, while Docker Compose runs the application components together.

## Architecture

The application has five main components:

| Component | Port | Responsibility |
|---|---:|---|
| Frontend | 5173 | React web application |
| API Gateway | 5000 | Routes requests to backend services |
| Book Service | 5001 | Manages book information |
| Order Service | 5002 | Manages shopping carts and orders |
| User Service | 5003 | Handles user registration and login |

Each backend service uses its own MongoDB database. The shopping cart is part of the Order Service.

## Technologies Used

### Frontend
- React
- Vite
- Redux Toolkit
- Axios
- Bootstrap

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)

### DevOps
- Docker
- Docker Compose
- GitHub Actions
- Docker Hub

### Monitoring and Logging
- Prometheus for metrics collection
- Grafana for dashboards
- Loki for log storage and querying
- Grafana Alloy for log collection and forwarding

## Main Features

- User registration and login
- Browse books and view book details
- Add books to shopping cart
- Create orders
- View order history
- Update book stock when orders are placed

## Project Structure

```text
BookStore-DevOps/
├── .github/
│   └── workflows/
│       └── ci-cd.yml
├── client/
│   ├── public/
│   └── src/
├── server/
│   ├── api-gateway/
│   └── services/
│       ├── book-service/
│       ├── order-service/
│       └── user-service/
├── docker-compose.yml
├── .gitignore
└── README.md
```

## Prerequisites

- Git
- Node.js and npm
- Docker Desktop
- Docker Compose

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/laihongpleng/BookStore-DevOps.git
```

### 2. Navigate to the Project

```bash
cd BookStore-DevOps
```

### 3. Configure Environment Variables

Configure the required environment variables for the backend services and Docker Compose.

These may include:
- MongoDB connection strings
- JWT secret
- Service URLs
- Application ports

Do not commit `.env` files or secret credentials to GitHub.

### 4. Build and Start the Application

```bash
docker compose up -d --build
```

### 5. Check Running Containers

```bash
docker compose ps
```

### 6. View Application Logs

```bash
docker compose logs -f
```


### 7. Access the Application

#### Application URLs

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| API Gateway | http://localhost:5000 |
| Gateway Health Check | http://localhost:5000/ |
| Book Service API | http://localhost:5000/api/books |
| Order Service API | http://localhost:5000/api/orders |
| User Authentication API | http://localhost:5000/api/auth |
| Shopping Cart API | http://localhost:5000/api/cart |

#### API Routes

All backend requests go through the API Gateway on port `5000`.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/books` | Retrieve all books |
| GET | `/api/books/:id` | Retrieve a book by ID |
| POST | `/api/books` | Create a new book |
| PUT | `/api/books/:id` | Update book information |
| DELETE | `/api/books/:id` | Delete a book |
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/orders` | Retrieve orders |
| POST | `/api/orders` | Create a new order |
| GET | `/api/cart` | Retrieve shopping cart |
| POST | `/api/cart` | Add an item to cart |

**Note:** The API routes above are a general outline. Confirm the exact methods and paths against your service route files before publishing. Some endpoints may require authentication.


## Automated Testing

Backend services use Node.js testing tools and Supertest for HTTP endpoint testing where configured.

To run tests, navigate to the relevant service directory and execute:

```bash
npm test
```

GitHub Actions also runs frontend validation, backend tests, and syntax checks.

## CI/CD Pipeline

GitHub Actions automates the project workflow.

The pipeline includes:

1. Check out the repository.
2. Set up Node.js.
3. Install dependencies.
4. Run frontend lint and build checks.
5. Run backend automated tests.
6. Validate backend syntax.
7. Build Docker images.
8. Push Docker images to Docker Hub.

Docker image publishing is configured for pushes to the `main` branch.

## Monitoring and Centralized Logging

The project uses the following monitoring and logging components:

- **Prometheus:** Collects application and system metrics.
- **Grafana:** Displays monitoring metrics and logs through dashboards.
- **Loki:** Stores and indexes application logs.
- **Grafana Alloy:** Collects and forwards container logs to Loki.

## Stopping the Application

To stop containers:

```bash
docker compose stop
```

## GitHub Repository

https://github.com/laihongpleng/BookStore-DevOps

## Project Purpose

This project demonstrates practical knowledge of:

- Microservices Architecture
- Containerization
- Docker Compose
- Automated Testing
- CI/CD Pipeline
- Monitoring
- Centralized Logging
- Cloud Deployment
