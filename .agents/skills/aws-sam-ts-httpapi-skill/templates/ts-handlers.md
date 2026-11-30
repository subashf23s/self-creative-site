# TypeScript Lambda Templates

## Pre-Token Generation Handler (`src/auth/preTokenGeneration.ts`)

```ts
import type { PreTokenGenerationV2TriggerEvent, PreTokenGenerationV2TriggerHandler } from "aws-lambda";

const GROUP_SCOPE_MAP: Record<string, string[]> = {
  students: ["courses:read"],
  instructors: ["courses:read", "courses:write"],
  admins: ["courses:read", "courses:write"],
};

export const handler: PreTokenGenerationV2TriggerHandler = async (
  event: PreTokenGenerationV2TriggerEvent
) => {
  const groups = event.request.groupConfiguration?.groupsToOverride ?? [];
  const scopeSet = new Set<string>();

  for (const group of groups) {
    const mappedScopes = GROUP_SCOPE_MAP[group] ?? [];
    for (const scope of mappedScopes) {
      scopeSet.add(scope);
    }
  }

  const scopesString = Array.from(scopeSet).join(" ");

  event.response = {
    claimsAndScopeOverrideDetails: {
      accessTokenGeneration: {
        scopesToAdd: Array.from(scopeSet),
      },
      idTokenGeneration: {
        claimsToOverride: {
          scope: scopesString,
          groups: groups.join(","),
        },
      },
    },
  };

  return event;
};
```

## Grouped Course API Handler (`src/courses/handler.ts`)

```ts
import type { APIGatewayProxyEventV2, APIGatewayProxyStructuredResultV2 } from "aws-lambda";

export interface CourseRecord {
  PK: string;
  SK: string;
  entityType: "COURSE";
  courseId: string;
  title: string;
  ownerId: string;
  isPublic: boolean;
  thumbnailUrl?: string;
}

export function buildCourseKeys(courseId: string): { PK: string; SK: string } {
  return {
    PK: `COURSE#${courseId}`,
    SK: "METADATA",
  };
}

export function buildUserCourseKeys(userId: string, courseId: string): { PK: string; SK: string } {
  return {
    PK: `USER#${userId}`,
    SK: `COURSE#${courseId}`,
  };
}

export function jsonResponse(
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
  const routeKey = event.routeKey;
  const cdnDomain = process.env.MEDIA_CDN_DOMAIN ?? "";
  const tableName = process.env.TABLE_NAME ?? "";

  if (!tableName) {
    return jsonResponse(500, { error: "Missing TABLE_NAME configuration" });
  }

  if (routeKey === "GET /courses/public") {
    return jsonResponse(200, {
      courses: [],
      cdnBaseUrl: cdnDomain ? `https://${cdnDomain}` : "",
    });
  }

  const jwtClaims = event.requestContext.authorizer?.jwt?.claims;
  const sub = typeof jwtClaims?.sub === "string" ? jwtClaims.sub : undefined;

  if (routeKey === "GET /courses/my") {
    if (!sub) {
      return jsonResponse(401, { error: "Unauthorized" });
    }
    return jsonResponse(200, { userId: sub, courses: [] });
  }

  if (routeKey === "POST /courses") {
    if (!sub) {
      return jsonResponse(401, { error: "Unauthorized" });
    }

    let parsed: { title?: unknown; isPublic?: unknown };
    try {
      parsed = event.body ? (JSON.parse(event.body) as { title?: unknown; isPublic?: unknown }) : {};
    } catch {
      return jsonResponse(400, { error: "Invalid JSON payload" });
    }

    if (typeof parsed.title !== "string" || parsed.title.trim().length === 0) {
      return jsonResponse(400, { error: "Course title is required" });
    }

    const courseId = crypto.randomUUID();
    const record: CourseRecord = {
      ...buildCourseKeys(courseId),
      entityType: "COURSE",
      courseId,
      title: parsed.title.trim(),
      ownerId: sub,
      isPublic: Boolean(parsed.isPublic),
    };

    return jsonResponse(201, { course: record });
  }

  return jsonResponse(404, { error: "Route not found" });
}
```
