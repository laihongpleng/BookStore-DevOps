
import dotenv from "dotenv";
import connectDB from "./config/database.js";
import app from "./app.js";

dotenv.config();

const PORT = process.env.PORT || 5003;

async function startServer() {
  await connectDB();

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`User Service running on port ${PORT}`);
  });
}

startServer();
