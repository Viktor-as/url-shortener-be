import "dotenv/config";

export const PORT = Number(process.env.PORT) || 3000;
export const BASE_URL = process.env.BASE_URL || "http://localhost:3000";
export const DATABASE_URL = process.env.DATABASE_URL;
export const NODE_ENV = process.env.NODE_ENV || "development";
