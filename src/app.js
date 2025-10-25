import Fastify from "fastify";
import cors from "@fastify/cors";
import multipart from "@fastify/multipart";

import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";

export async function buildApp() {
  const app = Fastify({
    logger: true,
    bodyLimit: 10 * 1024 * 1024, // 10MB limit
  });

  // ✅ Enable CORS (allow everything)
  await app.register(cors, {
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  });

  // ✅ Register multipart BEFORE routes - this is critical!
  await app.register(multipart, {
    limits: {
      fieldNameSize: 100,
      fieldSize: 1000000, // 1MB for text fields
      fields: 20,
      fileSize: 10 * 1024 * 1024, // 10MB per file
      files: 5,
      headerPairs: 2000,
    },
  });

  // ✅ Group routes under /api
  await app.register(
    async (api) => {
      await api.register(authRoutes, { prefix: "/auth" });
      await api.register(userRoutes, { prefix: "/user" });
    },
    { prefix: "/api" }
  );

  return app;
}
