import type { APIGatewayProxyStructuredResultV2 } from "aws-lambda";
import { getAuth, requireAuth, type ApiEvent, type AuthContext } from "./auth";
import { badRequest, errorResponse, HttpError, type HttpResult } from "./http";

export interface Ctx {
  event: ApiEvent;
  /** Present on protected routes, undefined on public ones. */
  auth: AuthContext | undefined;
  /** Same as ctx.auth but throws 401 when missing. Use inside protected handlers. */
  requireAuth(): AuthContext;
  param(name: string): string;
  query(name: string): string | undefined;
  /** Parsed JSON object body. Throws 400 when the body is missing, invalid or not an object. */
  body(): Record<string, unknown>;
}

export type RouteHandler = (ctx: Ctx) => Promise<HttpResult>;

function buildCtx(event: ApiEvent): Ctx {
  return {
    event,
    auth: getAuth(event),
    requireAuth: () => requireAuth(event),
    param(name) {
      const value = event.pathParameters?.[name];
      if (!value) throw badRequest(`Missing path parameter "${name}"`);
      return decodeURIComponent(value);
    },
    query: (name) => event.queryStringParameters?.[name],
    body() {
      if (!event.body) throw badRequest("Request body is required");
      const raw = event.isBase64Encoded
        ? Buffer.from(event.body, "base64").toString("utf8")
        : event.body;
      let parsed: unknown;
      try {
        parsed = JSON.parse(raw);
      } catch {
        throw badRequest("Request body must be valid JSON");
      }
      if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
        throw badRequest("Request body must be a JSON object");
      }
      return parsed as Record<string, unknown>;
    },
  };
}

/**
 * One Lambda serves a whole group of APIs. Payload format 2.0 gives every event a
 * `routeKey` such as "GET /courses/{courseId}", which is exactly the key used here,
 * so the table below mirrors the Events in template.yaml one to one.
 */
export function createRouter(routes: Record<string, RouteHandler>) {
  return async (event: ApiEvent): Promise<APIGatewayProxyStructuredResultV2> => {
    try {
      const handler = routes[event.routeKey];
      if (!handler) throw new HttpError(404, `No handler for ${event.routeKey}`, "not_found");
      return await handler(buildCtx(event));
    } catch (err) {
      return errorResponse(err);
    }
  };
}
