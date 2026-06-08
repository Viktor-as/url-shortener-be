import type { Request, Response, NextFunction } from "express";
import { flattenError, type ZodType } from "zod";

export function validate<T>(schema: ZodType<T>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({ error: flattenError(result.error) });
      return;
    }

    req.body = result.data;
    next();
  };
}

export function validateParams<T>(schema: ZodType<T>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.params);

    if (!result.success) {
      res.status(400).json({ error: flattenError(result.error) });
      return;
    }

    req.params = result.data as Request["params"];
    next();
  };
}
