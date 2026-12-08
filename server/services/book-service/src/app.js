import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import bookRoutes from "./routes/bookRoutes.js";

dotenv.config();
const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL
}));

app.use(express.json());

app.use("/api/books", bookRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "Book Service is running!"
  });
});

export default app;