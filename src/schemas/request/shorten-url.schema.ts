import { z } from "zod";

const allowedProtocols = new Set(["http:", "https:"]);

export const shortenUrlRequestSchema = z.object({
  url: z
    .url()
    .max(2048)
    .refine((value) => {
      try {
        return allowedProtocols.has(new URL(value).protocol);
      } catch {
        return false;
      }
    }, "URL must use http or https"),
});

export type ShortenUrlRequest = z.infer<typeof shortenUrlRequestSchema>;
