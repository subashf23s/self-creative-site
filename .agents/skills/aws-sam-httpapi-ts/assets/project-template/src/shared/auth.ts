import type { APIGatewayProxyEventV2WithJWTAuthorizer } from "aws-lambda";
import { forbidden, unauthorized } from "./http";
import type { Scope } from "./scopes";

export type ApiEvent = APIGatewayProxyEventV2WithJWTAuthorizer;

export interface AuthContext {
  /** Cognito user id (the `sub` claim). Use it as the owner key for user data. */
  sub: string;
  groups: string[];
  scopes: string[];
}

/**
 * HTTP API flattens array claims into a string such as "[admin instructor]",
 * and `scope` arrives as "openid courses:read". Normalise both shapes.
 */
export function parseListClaim(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value !== "string") return [];
  return value
    .replace(/^\[|\]$/g, "")
    .split(/[\s,]+/)
    .filter(Boolean);
}

/** Returns undefined on public routes, where API Gateway adds no authorizer context. */
export function getAuth(event: ApiEvent): AuthContext | undefined {
  const jwt = event.requestContext.authorizer?.jwt;
  if (!jwt) return undefined;
  const claims = jwt.claims ?? {};
  const sub = typeof claims.sub === "string" ? claims.sub : "";
  if (!sub) return undefined;
  return {
    sub,
    groups: parseListClaim(claims["cognito:groups"]),
    scopes: jwt.scopes ?? parseListClaim(claims.scope),
  };
}

export function requireAuth(event: ApiEvent): AuthContext {
  const auth = getAuth(event);
  if (!auth) throw unauthorized();
  return auth;
}

export const hasScope = (auth: AuthContext, scope: Scope): boolean => auth.scopes.includes(scope);

/** Route-level scopes are enforced by API Gateway. Use this only for finer, resource-level rules. */
export function requireScope(auth: AuthContext, scope: Scope): void {
  if (!hasScope(auth, scope)) throw forbidden();
}
