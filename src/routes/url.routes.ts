import { Router } from "express";
import { shorten, resolve } from "../controllers/url.controller.js";
import { validate, validateParams } from "../middleware/validate.js";
import { shortenUrlRequestSchema } from "../schemas/request/shorten-url.schema.js";
import { resolveUrlParamsSchema } from "../schemas/request/resolve-url.schema.js";

const apiRouter = Router();

apiRouter.post("/shorten", validate(shortenUrlRequestSchema), shorten);
apiRouter.get(
  "/urls/:code",
  validateParams(resolveUrlParamsSchema),
  resolve,
);

export { apiRouter };
