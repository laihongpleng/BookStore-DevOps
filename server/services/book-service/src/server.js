
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/database.js";
import bookRoutes from "./routes/bookRoutes.js";

dotenv.config();

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL
}));

app.use(express.json());

// Book routes
app.use("/api/books", bookRoutes);

// Test API
app.get("/", (req, res) => {
  res.json({
    message: "Book Service is running!"
  });
});

const PORT = process.env.PORT || 5001;

async function startServer() {
  await connectDB();

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Book Service running on port ${PORT}`);
  });
}

startServer();
