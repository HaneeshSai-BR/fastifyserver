import Fastify from "fastify";
import authRoutes from "./routes/auth.routes.js";
import adminRoutes from "./routes/admin/admin.routes.js";

const app = Fastify({
  logger: true,
});

// // Register plugins
// app.register(prismaPlugin);

// Register routes
app.register(
  async (api, opts) => {
    // everything in here will have /api prefix
    api.register(authRoutes, { prefix: "/auth" });
    api.register(adminRoutes, { prefix: "/admin" });
  },
  { prefix: "/api" }
);

app.get("/test", (req, res) => {
  res.send("hii");
});

export default app;
