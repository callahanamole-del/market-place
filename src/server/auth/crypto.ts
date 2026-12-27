import "server-only";
import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";

export const hashToken = (value: string) =>
  createHash("sha256").update(value).digest("hex");

export const createRawToken = () => randomBytes(32).toString("base64url");

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}
