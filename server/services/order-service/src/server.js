
import connectDB from "./config/database.js";
import app from "./app.js";

const PORT = process.env.PORT || 5002;

async function startServer() {
  await connectDB();

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Order Service running on port ${PORT}`);
  });
}

startServer();
