import { Prisma } from "../generated/prisma/client.js";
import { BASE_URL } from "../config/env.js";
import { prisma } from "../config/prisma.js";
import { generateShortCode } from "../utils/generateCode.js";
import { NotFoundError } from "../utils/errors.js";

const MAX_CREATE_RETRIES = 5;

function buildShortUrl(shortCode: string): string {
  const base = BASE_URL.replace(/\/$/, "");
  return `${base}/${shortCode}`;
}

function isUniqueConstraintError(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}

export async function shortenUrl(originalUrl: string): Promise<{
  shortCode: string;
  shortUrl: string;
}> {
  const existing = await prisma.url.findFirst({
    where: { originalUrl },
    select: { shortCode: true },
  });

  if (existing) {
    return {
      shortCode: existing.shortCode,
      shortUrl: buildShortUrl(existing.shortCode),
    };
  }

  for (let attempt = 0; attempt < MAX_CREATE_RETRIES; attempt++) {
    const shortCode = generateShortCode();

    try {
      await prisma.url.create({
        data: { shortCode, originalUrl },
      });

      return { shortCode, shortUrl: buildShortUrl(shortCode) };
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        continue;
      }
      throw error;
    }
  }

  throw new Error("Failed to generate a unique short code");
}

export async function resolveUrl(
  code: string,
): Promise<{ originalUrl: string }> {
  try {
    const record = await prisma.url.update({
      where: { shortCode: code },
      data: { clickCount: { increment: 1 } },
      select: { originalUrl: true },
    });

    return { originalUrl: record.originalUrl };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      throw new NotFoundError("Short URL not found");
    }
    throw error;
  }
}
