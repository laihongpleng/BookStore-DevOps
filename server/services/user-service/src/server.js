
import "dotenv/config";

import connectDB from "./config/database.js";
import app from "./app.js";

const PORT = process.env.PORT || 5003;

async function startServer() {
  try {
    await connectDB();

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`User Service running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start User Service:", error.message);
    process.exit(1);
  }
}

startServer();
