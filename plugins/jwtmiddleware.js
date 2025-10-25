// /middlewares/auth.middleware.js
import jwt from "jsonwebtoken";

/**
 * Middleware to verify JWT token for protected routes.
 * Usage: fastify.addHook('preHandler', verifyJWT)
 */
export async function verifyJWT(req, res) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.code(401).send({
        success: false,
        message: "Authorization token missing or invalid.",
      });
    }

    const token = authHeader.split(" ")[1];

    // Verify the token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user info to request for later use
    req.user = decoded;

    // Continue to route handler
  } catch (error) {
    console.error("JWT verification failed:", error);
    return res.code(401).send({
      success: false,
      message: "Invalid or expired token.",
    });
  }
}
