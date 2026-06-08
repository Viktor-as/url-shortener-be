import { customAlphabet } from "nanoid";

const alphabet =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-";
const nanoid = customAlphabet(alphabet, 8);

export function generateShortCode(): string {
  return nanoid();
}
