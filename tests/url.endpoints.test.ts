import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import { createNotFoundError } from "./helpers/prisma-mock.js";
import { shortenUrlResponseSchema } from "../src/schemas/response/shorten-url.schema.js";
import { resolveUrlResponseSchema } from "../src/schemas/response/resolve-url.schema.js";

const { prismaMock, resetPrismaMock } = vi.hoisted(() => {
  const prismaMock = {
    url: {
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
  };

  const resetPrismaMock = () => {
    prismaMock.url.findFirst.mockReset();
    prismaMock.url.create.mockReset();
    prismaMock.url.update.mockReset();
  };

  return { prismaMock, resetPrismaMock };
});

vi.mock("../src/config/prisma.js", () => ({
  prisma: prismaMock,
}));

import app from "../src/app.js";

const BASE_URL = "http://localhost:3001";

describe("POST /api/shorten", () => {
  beforeEach(() => {
    resetPrismaMock();
  });

  it("returns 201 with shortCode and shortUrl for a valid URL", async () => {
    prismaMock.url.findFirst.mockResolvedValue(null);
    prismaMock.url.create.mockResolvedValue({});

    const response = await request(app)
      .post("/api/shorten")
      .send({ url: "https://example.com/page" })
      .expect(201);

    const parsed = shortenUrlResponseSchema.safeParse(response.body);
    expect(parsed.success).toBe(true);

    expect(response.body.shortUrl).toBe(
      `${BASE_URL}/${response.body.shortCode}`,
    );
    expect(prismaMock.url.create).toHaveBeenCalledOnce();
    expect(prismaMock.url.create).toHaveBeenCalledWith({
      data: {
        shortCode: response.body.shortCode,
        originalUrl: "https://example.com/page",
      },
    });
  });

  it("returns existing shortCode when URL already exists (dedup)", async () => {
    prismaMock.url.findFirst.mockResolvedValue({ shortCode: "abc12345" });

    const response = await request(app)
      .post("/api/shorten")
      .send({ url: "https://example.com/existing" })
      .expect(201);

    expect(response.body).toEqual({
      shortCode: "abc12345",
      shortUrl: `${BASE_URL}/abc12345`,
    });
    expect(prismaMock.url.create).not.toHaveBeenCalled();
  });

  it("returns 400 when url is missing", async () => {
    const response = await request(app)
      .post("/api/shorten")
      .send({})
      .expect(400);

    expect(response.body).toHaveProperty("error");
    expect(prismaMock.url.findFirst).not.toHaveBeenCalled();
  });

  it("returns 400 for an invalid URL", async () => {
    const response = await request(app)
      .post("/api/shorten")
      .send({ url: "not-a-url" })
      .expect(400);

    expect(response.body).toHaveProperty("error");
    expect(prismaMock.url.findFirst).not.toHaveBeenCalled();
  });

  it("returns 400 for a disallowed protocol", async () => {
    const response = await request(app)
      .post("/api/shorten")
      .send({ url: "ftp://example.com/file" })
      .expect(400);

    expect(response.body).toHaveProperty("error");
    expect(prismaMock.url.findFirst).not.toHaveBeenCalled();
  });
});

describe("GET /api/urls/:code", () => {
  beforeEach(() => {
    resetPrismaMock();
  });

  it("returns 200 with originalUrl and increments clickCount", async () => {
    prismaMock.url.update.mockResolvedValue({
      originalUrl: "https://example.com",
    });

    const response = await request(app)
      .get("/api/urls/abc12345")
      .expect(200);

    const parsed = resolveUrlResponseSchema.safeParse(response.body);
    expect(parsed.success).toBe(true);
    expect(response.body.originalUrl).toBe("https://example.com");

    expect(prismaMock.url.update).toHaveBeenCalledOnce();
    expect(prismaMock.url.update).toHaveBeenCalledWith({
      where: { shortCode: "abc12345" },
      data: { clickCount: { increment: 1 } },
      select: { originalUrl: true },
    });
  });

  it("returns 404 when short code is not found", async () => {
    prismaMock.url.update.mockRejectedValue(createNotFoundError());

    const response = await request(app)
      .get("/api/urls/missing1")
      .expect(404);

    expect(response.body).toEqual({ error: "Short URL not found" });
  });

  it("returns 400 for an invalid code format", async () => {
    const response = await request(app)
      .get("/api/urls/invalid!")
      .expect(400);

    expect(response.body).toHaveProperty("error");
    expect(prismaMock.url.update).not.toHaveBeenCalled();
  });

  it("returns 400 when code exceeds max length", async () => {
    const response = await request(app)
      .get("/api/urls/abcdefghijk")
      .expect(400);

    expect(response.body).toHaveProperty("error");
    expect(prismaMock.url.update).not.toHaveBeenCalled();
  });
});

describe("unknown routes", () => {
  it("returns 404 for unknown API paths", async () => {
    const response = await request(app).get("/api/unknown").expect(404);

    expect(response.body).toEqual({ error: "Not found" });
  });
});
