import type { APIGatewayProxyStructuredResultV2 } from "aws-lambda";

export type HttpResult = APIGatewayProxyStructuredResultV2;

const JSON_HEADERS = { "content-type": "application/json; charset=utf-8" };

export function json(statusCode: number, body: unknown): HttpResult {
  return { statusCode, headers: JSON_HEADERS, body: JSON.stringify(body) };
}

export const ok = (body: unknown): HttpResult => json(200, body);
export const created = (body: unknown): HttpResult => json(201, body);
export const noContent = (): HttpResult => ({ statusCode: 204 });

/** Throw from anywhere inside a route handler; the router turns it into a JSON error response. */
export class HttpError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
    public readonly code: string = "error",
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

export const badRequest = (message: string, details?: unknown) =>
  new HttpError(400, message, "bad_request", details);
export const unauthorized = (message = "Authentication required") =>
  new HttpError(401, message, "unauthorized");
export const forbidden = (message = "You do not have access to this resource") =>
  new HttpError(403, message, "forbidden");
export const notFound = (message = "Not found") => new HttpError(404, message, "not_found");
export const conflict = (message: string) => new HttpError(409, message, "conflict");

export function errorResponse(err: unknown): HttpResult {
  if (err instanceof HttpError) {
    return json(err.statusCode, {
      error: { code: err.code, message: err.message, details: err.details },
    });
  }
  // Never leak internals to the caller; the stack goes to CloudWatch.
  console.error("Unhandled error", err);
  return json(500, { error: { code: "internal_error", message: "Internal server error" } });
}
