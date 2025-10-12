import { createAccount, login } from "../controllers/auth.controller.js";

export default async function authRoutes(fastify, options) {
  fastify.post("/create-account", createAccount);

  fastify.post("/login", login);
}
