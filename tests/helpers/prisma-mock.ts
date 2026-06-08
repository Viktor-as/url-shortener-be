import { Prisma } from "../../src/generated/prisma/client.js";

export function createNotFoundError() {
  return new Prisma.PrismaClientKnownRequestError(
    "An operation failed because it depends on one or more records that were required but not found.",
    { code: "P2025", clientVersion: "test" },
  );
}
