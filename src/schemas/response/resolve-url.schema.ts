import { z } from "zod";

export const resolveUrlResponseSchema = z.object({
  originalUrl: z.url(),
});

export type ResolveUrlResponse = z.infer<typeof resolveUrlResponseSchema>;
