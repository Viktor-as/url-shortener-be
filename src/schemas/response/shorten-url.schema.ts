import { z } from "zod";

export const shortenUrlResponseSchema = z.object({
  shortCode: z.string(),
  shortUrl: z.url(),
});

export type ShortenUrlResponse = z.infer<typeof shortenUrlResponseSchema>;
