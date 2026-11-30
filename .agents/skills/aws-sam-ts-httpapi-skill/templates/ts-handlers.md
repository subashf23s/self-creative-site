# TypeScript Lambda Scaffolds

These are starter examples, not production-ready handlers. Add project-specific validation, persistence, observability, and tests before treating an API route as implemented.

## Pre-Token Generation Handler (`src/auth/preTokenGeneration.ts`)

This example adds scopes to the access token based on trusted user-pool groups. Configure the user pool to send a V2 or V3 event before using access-token customization.

```ts
import type {
  PreTokenGenerationV2TriggerEvent,
  PreTokenGenerationV2TriggerHandler,
} from "aws-lambda";

const GROUP_SCOPE_MAP: Record<string, string[]> = {
  students: ["courses:read"],
  instructors: ["courses:read", "courses:write"],
  admins: ["courses:read", "courses:write"],
};

export const handler: PreTokenGenerationV2TriggerHandler = async (
  event: PreTokenGenerationV2TriggerEvent
) => {
  const groups = event.request.groupConfiguration?.groupsToOverride ?? [];
  const scopes = new Set<string>();

  for (const group of groups) {
    for (const scope of GROUP_SCOPE_MAP[group] ?? []) {
      scopes.add(scope);
    }
  }

  event.response = {
    claimsAndScopeOverrideDetails: {
      accessTokenGeneration: {
        scopesToAdd: [...scopes],
      },
    },
  };

  return event;
};
```

Only map groups assigned through a trusted administrative process. Keep the scope map aligned with the API's route-level `AuthorizationScopes`.

## Grouped Course API Route Scaffold (`src/courses/handler.ts`)

The routes and authorization are declared in the SAM template. This handler deliberately returns `501` for known routes until application behavior is implemented; it does not pretend that empty data or an in-memory object was persisted.

```ts
import type {
  APIGatewayProxyEventV2,
  APIGatewayProxyStructuredResultV2,
} from "aws-lambda";

const ROUTES = new Set([
  "GET /courses/public",
  "GET /courses/my",
  "POST /courses",
]);

function jsonResponse(
  statusCode: number,
  body: Record<string, unknown>
): APIGatewayProxyStructuredResultV2 {
  return {
    statusCode,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  };
}

export async function handler(
  event: APIGatewayProxyEventV2
): Promise<APIGatewayProxyStructuredResultV2> {
  if (!ROUTES.has(event.routeKey)) {
    return jsonResponse(404, { error: "Route not found" });
  }

  return jsonResponse(501, {
    error: "Route handler is not implemented",
    route: event.routeKey,
  });
}
```

Implement each route using validated input, the verified JWT claims in `requestContext.authorizer`, and the repository's existing persistence helpers. Add only the IAM actions and resources those implementations require.
