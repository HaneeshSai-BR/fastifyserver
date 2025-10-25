import dotenv from "dotenv";
import { buildApp } from "./app.js";

dotenv.config();

const PORT = process.env.PORT || 3000;

const start = async () => {
  try {
    const app = await buildApp(); // ✅ Await the async buildApp function
    await app.listen({ port: PORT, host: "0.0.0.0" });
    console.log(`🚀 Server running at http://localhost:${PORT}`);
  } catch (err) {
    console.error("❌ Server failed to start:", err);
    process.exit(1);
  }
};

start();
