import type { Request, Response, NextFunction } from "express";
import { NODE_ENV } from "../config/env.js";
import { AppError } from "../utils/errors.js";

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  const message =
    NODE_ENV === "production" ? "Internal server error" : err.message;

  res.status(500).json({ error: message });
}
