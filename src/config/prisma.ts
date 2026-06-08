import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma/client.js";
import { DATABASE_URL } from "./env.js";

function createAdapter() {
  if (!DATABASE_URL) {
    throw new Error("DATABASE_URL is not set");
  }

  const url = new URL(DATABASE_URL);

  return new PrismaMariaDb({
    host: url.hostname,
    port: Number(url.port) || 3306,
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: url.pathname.slice(1),
    connectionLimit: 5,
  });
}

export const prisma = new PrismaClient({ adapter: createAdapter() });
