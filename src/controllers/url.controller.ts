import type { Request, Response, NextFunction } from "express";
import type { ShortenUrlRequest } from "../schemas/request/shorten-url.schema.js";
import type { ResolveUrlParams } from "../schemas/request/resolve-url.schema.js";
import { shortenUrl, resolveUrl } from "../services/url.service.js";

export async function shorten(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { url } = req.body as ShortenUrlRequest;
    const result = await shortenUrl(url);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export async function resolve(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { code } = req.params as ResolveUrlParams;
    const result = await resolveUrl(code);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}
