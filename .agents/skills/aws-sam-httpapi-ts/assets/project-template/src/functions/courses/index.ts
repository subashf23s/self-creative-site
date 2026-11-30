import { randomUUID } from "node:crypto";
import { GetCommand, PutCommand, DeleteCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { hasScope } from "../../shared/auth";
import { ddb, isConditionalFailure, TABLE_NAME } from "../../shared/dynamo";
import { conflict, created, forbidden, noContent, notFound, ok } from "../../shared/http";
import { createRouter, type Ctx, type RouteHandler } from "../../shared/router";
import { SCOPES } from "../../shared/scopes";
import {
  decodeCursor,
  encodeCursor,
  optionalEnum,
  optionalNumber,
  optionalString,
  parseLimit,
  requireString,
} from "../../shared/validation";

const STATUSES = ["draft", "published"] as const;
type Status = (typeof STATUSES)[number];

interface CourseItem {
  pk: string;
  sk: string;
  id: string;
  title: string;
  description: string;
  price: number;
  status: Status;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
  // GSI1 only exists while published (public catalogue); GSI2 always exists (owner listing).
  gsi1pk?: string;
  gsi1sk?: string;
  gsi2pk: string;
  gsi2sk: string;
}

const PUBLISHED_PK = "COURSES#PUBLISHED";
const courseKey = (id: string) => ({ pk: `COURSE#${id}`, sk: "META" });

/** Strip storage keys before returning an item to clients. */
function toCourse(item: CourseItem) {
  const { id, title, description, price, status, ownerId, createdAt, updatedAt } = item;
  return { id, title, description, price, status, ownerId, createdAt, updatedAt };
}

function withIndexKeys(item: Omit<CourseItem, "gsi1pk" | "gsi1sk" | "gsi2pk" | "gsi2sk">): CourseItem {
  return {
    ...item,
    gsi1pk: item.status === "published" ? PUBLISHED_PK : undefined,
    gsi1sk: item.status === "published" ? `${item.createdAt}#${item.id}` : undefined,
    gsi2pk: `OWNER#${item.ownerId}`,
    gsi2sk: `${item.createdAt}#${item.id}`,
  };
}

async function loadCourse(id: string): Promise<CourseItem | undefined> {
  const res = await ddb.send(new GetCommand({ TableName: TABLE_NAME, Key: courseKey(id) }));
  return res.Item as CourseItem | undefined;
}

async function queryIndex(ctx: Ctx, indexName: string, pkAttr: string, pkValue: string) {
  const res = await ddb.send(
    new QueryCommand({
      TableName: TABLE_NAME,
      IndexName: indexName,
      KeyConditionExpression: "#pk = :pk",
      ExpressionAttributeNames: { "#pk": pkAttr },
      ExpressionAttributeValues: { ":pk": pkValue },
      ScanIndexForward: false, // newest first
      Limit: parseLimit(ctx.query("limit")),
      ExclusiveStartKey: decodeCursor(ctx.query("cursor")),
    }),
  );
  return {
    items: (res.Items as CourseItem[] | undefined ?? []).map(toCourse),
    nextCursor: encodeCursor(res.LastEvaluatedKey),
  };
}

// ---------------------------------------------------------------------------
// Route table. Keys are `routeKey`s, so they mirror the Events in template.yaml.
// Scopes are enforced by API Gateway before this code runs; handlers only add
// resource-level rules (ownership).
// ---------------------------------------------------------------------------

/** GET /courses (public) */
const listPublicCourses: RouteHandler = async (ctx) =>
  ok(await queryIndex(ctx, "GSI1", "gsi1pk", PUBLISHED_PK));

/** GET /courses/{courseId} (public, published courses only) */
const getPublicCourse: RouteHandler = async (ctx) => {
  const course = await loadCourse(ctx.param("courseId"));
  if (!course || course.status !== "published") throw notFound("Course not found");
  return ok(toCourse(course));
};

/** GET /courses/mine (scope courses:read) */
const listMyCourses: RouteHandler = async (ctx) => {
  const { sub } = ctx.requireAuth();
  return ok(await queryIndex(ctx, "GSI2", "gsi2pk", `OWNER#${sub}`));
};

/** POST /courses (scope courses:write) */
const createCourse: RouteHandler = async (ctx) => {
  const { sub } = ctx.requireAuth();
  const body = ctx.body();
  const now = new Date().toISOString();
  const id = randomUUID();
  const item = withIndexKeys({
    ...courseKey(id),
    id,
    title: requireString(body, "title", { min: 3, max: 120 }),
    description: optionalString(body, "description", { max: 4000 }) ?? "",
    price: optionalNumber(body, "price", { min: 0 }) ?? 0,
    status: optionalEnum(body, "status", STATUSES) ?? "draft",
    ownerId: sub,
    createdAt: now,
    updatedAt: now,
  });

  await ddb.send(
    new PutCommand({ TableName: TABLE_NAME, Item: item, ConditionExpression: "attribute_not_exists(pk)" }),
  );
  return created(toCourse(item));
};

/** PATCH /courses/{courseId} (scope courses:write or courses:admin; owners edit their own, admins any) */
const updateCourse: RouteHandler = async (ctx) => {
  const auth = ctx.requireAuth();
  const existing = await loadCourse(ctx.param("courseId"));
  if (!existing) throw notFound("Course not found");
  if (existing.ownerId !== auth.sub && !hasScope(auth, SCOPES.coursesAdmin)) throw forbidden();

  const body = ctx.body();
  const updated = withIndexKeys({
    pk: existing.pk,
    sk: existing.sk,
    id: existing.id,
    title: optionalString(body, "title", { min: 3, max: 120 }) ?? existing.title,
    description: optionalString(body, "description", { max: 4000 }) ?? existing.description,
    price: optionalNumber(body, "price", { min: 0 }) ?? existing.price,
    status: optionalEnum(body, "status", STATUSES) ?? existing.status,
    ownerId: existing.ownerId,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  });

  try {
    // Optimistic lock: fail if someone else changed the item since we read it.
    await ddb.send(
      new PutCommand({
        TableName: TABLE_NAME,
        Item: updated,
        ConditionExpression: "updatedAt = :prev",
        ExpressionAttributeValues: { ":prev": existing.updatedAt },
      }),
    );
  } catch (err) {
    if (isConditionalFailure(err)) throw conflict("Course was modified concurrently, retry");
    throw err;
  }
  return ok(toCourse(updated));
};

/** DELETE /courses/{courseId} (scope courses:admin) */
const deleteCourse: RouteHandler = async (ctx) => {
  try {
    await ddb.send(
      new DeleteCommand({
        TableName: TABLE_NAME,
        Key: courseKey(ctx.param("courseId")),
        ConditionExpression: "attribute_exists(pk)",
      }),
    );
  } catch (err) {
    if (isConditionalFailure(err)) throw notFound("Course not found");
    throw err;
  }
  return noContent();
};

export const handler = createRouter({
  "GET /courses": listPublicCourses,
  "GET /courses/{courseId}": getPublicCourse,
  "GET /courses/mine": listMyCourses,
  "POST /courses": createCourse,
  "PATCH /courses/{courseId}": updateCourse,
  "DELETE /courses/{courseId}": deleteCourse,
});
