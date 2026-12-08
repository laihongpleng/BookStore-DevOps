
import jwt from "jsonwebtoken";

function protect(req, res, next) {
  const authHeader = req.headers.authorization;

  // Check whether Authorization header exists
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Not authenticated. Please provide a valid token."
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    // Verify JWT using the shared access-token secret
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // Attach authenticated user information
    req.user = {
      id: decoded.id,
      role: decoded.role
    };

    next();

  } catch (error) {
    const message =
      error.name === "TokenExpiredError"
        ? "Token expired. Please log in again."
        : "Invalid token.";

    return res.status(401).json({
      message
    });
  }
}

export default protect;
