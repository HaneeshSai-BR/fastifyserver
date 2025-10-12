import { registerCafe } from "../../controllers/admins/admin.controller.js";

export default async function adminRoutes(fastify, options) {
  fastify.post("/register-cafe", registerCafe);
}
