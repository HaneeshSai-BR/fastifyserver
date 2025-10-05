import Fastify from "fastify";

const app = Fastify({
  logger: true,
});

// // Register plugins
// app.register(prismaPlugin);

// // Register routes
// app.register(userRoutes, { prefix: "/users" });

app.get("/test", (req, res) => {
  res.send("hii");
});

export default app;
