import { z } from "zod";

export const resolveUrlParamsSchema = z.object({
  code: z
    .string()
    .min(1)
    .max(10)
    .regex(/^[A-Za-z0-9_-]+$/),
});

export type ResolveUrlParams = z.infer<typeof resolveUrlParamsSchema>;
