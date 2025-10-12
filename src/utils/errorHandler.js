export function errorHandler(error, reply) {
  console.error(error);

  // Prisma "Record not found"
  if (error.code === "P2025") {
    return reply.status(404).send({ error: "Record not found" });
  }

  // Prisma "Unique constraint failed"
  if (error.code === "P2002") {
    const target = error.meta?.target?.join(", ") || "field";
    return reply.status(409).send({
      error: `A record with this ${target} already exists.`,
    });
  }

  // Validation error
  if (error.name === "ValidationError") {
    return reply.status(400).send({ error: error.message });
  }

  // Default fallback
  return reply.status(500).send({ error: "Internal Server Error" });
}
