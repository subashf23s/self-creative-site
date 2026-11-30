import { badRequest } from "./http";

type Body = Record<string, unknown>;

interface StringRules {
  min?: number;
  max: number;
}

/** Required string field. */
export function requireString(body: Body, key: string, rules: StringRules): string {
  const value = optionalString(body, key, rules);
  if (value === undefined) throw badRequest(`"${key}" is required`);
  return value;
}

/** Optional string field: returns undefined when the key is absent. */
export function optionalString(body: Body, key: string, rules: StringRules): string | undefined {
  const raw = body[key];
  if (raw === undefined) return undefined;
  if (typeof raw !== "string") throw badRequest(`"${key}" must be a string`);
  const value = raw.trim();
  const min = rules.min ?? 0;
  if (value.length < min || value.length > rules.max) {
    throw badRequest(`"${key}" must be between ${min} and ${rules.max} characters`);
  }
  return value;
}

export function optionalEnum<T extends string>(
  body: Body,
  key: string,
  allowed: readonly T[],
): T | undefined {
  const raw = body[key];
  if (raw === undefined) return undefined;
  if (typeof raw !== "string" || !allowed.includes(raw as T)) {
    throw badRequest(`"${key}" must be one of: ${allowed.join(", ")}`);
  }
  return raw as T;
}

export function optionalNumber(
  body: Body,
  key: string,
  rules: { min?: number; max?: number } = {},
): number | undefined {
  const raw = body[key];
  if (raw === undefined) return undefined;
  if (typeof raw !== "number" || !Number.isFinite(raw)) throw badRequest(`"${key}" must be a number`);
  if (rules.min !== undefined && raw < rules.min) throw badRequest(`"${key}" must be >= ${rules.min}`);
  if (rules.max !== undefined && raw > rules.max) throw badRequest(`"${key}" must be <= ${rules.max}`);
  return raw;
}

/** Cursor pagination helpers: the cursor is DynamoDB's LastEvaluatedKey, base64url encoded. */
export function encodeCursor(key: Record<string, unknown> | undefined): string | undefined {
  return key ? Buffer.from(JSON.stringify(key)).toString("base64url") : undefined;
}

export function decodeCursor(cursor: string | undefined): Record<string, unknown> | undefined {
  if (!cursor) return undefined;
  try {
    const parsed: unknown = JSON.parse(Buffer.from(cursor, "base64url").toString("utf8"));
    if (typeof parsed === "object" && parsed !== null) return parsed as Record<string, unknown>;
  } catch {
    // fall through
  }
  throw badRequest("Invalid cursor");
}

export function parseLimit(raw: string | undefined, fallback = 20, max = 50): number {
  if (raw === undefined) return fallback;
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 1) throw badRequest('"limit" must be a positive integer');
  return Math.min(n, max);
}
