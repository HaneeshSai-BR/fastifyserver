import jwt from "jsonwebtoken";

const SECRET = process.env.JWT_SECRET || "supersecretkey";

// Sign a token
export function signToken(payload, expiresIn = "1h") {
  return jwt.sign(payload, SECRET);
}

// Verify a token
export function verifyToken(token) {
  try {
    return jwt.verify(token, SECRET);
  } catch (err) {
    throw new Error("Invalid token");
  }
}

// Middleware for Fastify routes
export async function jwtMiddleware(request, reply) {
  const authHeader = request.headers["authorization"];
  if (!authHeader) {
    return reply.status(401).send({ error: "Unauthorized" });
  }

  const token = authHeader.replace("Bearer ", "");
  try {
    request.user = verifyToken(token); // attach decoded payload to request
  } catch (err) {
    return reply.status(401).send({ error: "Unauthorized" });
  }
}
