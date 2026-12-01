import "server-only";
import { SignJWT, jwtVerify } from "jose";

/**
 * Token signing only, with no cookie access, so both proxy.ts (which reads req.cookies) and
 * lib/session.ts (which uses next/headers) can share it.
 *
 * The payload is signed, not encrypted: anyone holding the cookie can read it. Keep it minimal
 * (user id, role) and never put PII or secrets in it.
 */
export type SessionPayload = {
  userId: string;
  role: "user" | "admin";
};

const MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

function key(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET must be set to a random string of at least 32 characters");
  }
  return new TextEncoder().encode(secret);
}

export async function signToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE_SECONDS}s`)
    .sign(key());
}

/** Returns null for a missing, tampered or expired token. Never throws on bad input. */
export async function readToken(token: string | undefined): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
    if (typeof payload.userId !== "string") return null;
    if (payload.role !== "user" && payload.role !== "admin") return null;
    return { userId: payload.userId, role: payload.role };
  } catch {
    return null;
  }
}

export const SESSION_MAX_AGE_SECONDS = MAX_AGE_SECONDS;
