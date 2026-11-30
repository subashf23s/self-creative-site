import { GetCommand, PutCommand, DeleteCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { ddb, TABLE_NAME } from "../../shared/dynamo";
import { badRequest, created, noContent, notFound, ok } from "../../shared/http";
import { createRouter, type RouteHandler } from "../../shared/router";
import {
  PAGE_STATUSES,
  PAGE_TYPES,
  type PageRecord,
  type PageStatus,
  type PageType,
  type SectionBlock,
} from "../../shared/types";
import { optionalString, requireString } from "../../shared/validation";

interface PageItem extends PageRecord {
  pk: string;
  sk: string;
  gsi1pk: string;
  gsi1sk: string;
}

const pageKey = (slug: string) => ({ pk: `PAGE#${slug}`, sk: "META" });

function normalizeSlug(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/^\/+|\/+$/g, "")
    .replace(/[^a-z0-9-/]+/g, "-")
    .replace(/-+/g, "-");
  if (!cleaned || cleaned === "admin" || cleaned.startsWith("admin/")) {
    throw badRequest("Invalid page slug");
  }
  return cleaned;
}

function toPage(item: PageItem): PageRecord {
  const {
    slug,
    title,
    pageType,
    status,
    seo,
    sections,
    createdAt,
    updatedAt,
    publishedAt,
  } = item;
  return {
    slug,
    title,
    pageType,
    status,
    seo,
    sections,
    createdAt,
    updatedAt,
    publishedAt,
  };
}

function withIndexKeys(page: PageRecord): PageItem {
  return {
    ...page,
    ...pageKey(page.slug),
    gsi1pk: `PAGES#${page.status}`,
    gsi1sk: `${page.pageType}#${page.slug}`,
  };
}

async function loadPage(slug: string): Promise<PageItem | undefined> {
  const res = await ddb.send(new GetCommand({ TableName: TABLE_NAME, Key: pageKey(slug) }));
  return res.Item as PageItem | undefined;
}

async function queryPagesByStatus(status: PageStatus): Promise<PageRecord[]> {
  const res = await ddb.send(
    new QueryCommand({
      TableName: TABLE_NAME,
      IndexName: "GSI1",
      KeyConditionExpression: "#pk = :pk",
      ExpressionAttributeNames: { "#pk": "gsi1pk" },
      ExpressionAttributeValues: { ":pk": `PAGES#${status}` },
    }),
  );
  return ((res.Items as PageItem[] | undefined) ?? []).map(toPage);
}

function parsePageType(value: unknown, fallback: PageType = "landing"): PageType {
  if (value === undefined) return fallback;
  if (typeof value === "string" && (PAGE_TYPES as readonly string[]).includes(value)) {
    return value as PageType;
  }
  throw badRequest(`pageType must be one of: ${PAGE_TYPES.join(", ")}`);
}

function parseSections(value: unknown): SectionBlock[] {
  if (!Array.isArray(value)) throw badRequest("sections must be an array");
  return value as SectionBlock[];
}

/** GET /public/pages */
const listPublicPages: RouteHandler = async () => {
  const items = await queryPagesByStatus("published");
  return ok({ items });
};

/** GET /public/pages/{slug} */
const getPublicPage: RouteHandler = async (ctx) => {
  const slug = normalizeSlug(ctx.param("slug"));
  const item = await loadPage(slug);
  if (!item || item.status !== "published") throw notFound("Page not found");
  return ok(toPage(item));
};

/** GET /admin/pages */
const listAdminPages: RouteHandler = async () => {
  const [published, drafts] = await Promise.all([
    queryPagesByStatus("published"),
    queryPagesByStatus("draft"),
  ]);
  const items = [...published, ...drafts].sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt),
  );
  return ok({ items });
};

/** GET /admin/pages/{slug} */
const getAdminPage: RouteHandler = async (ctx) => {
  const slug = normalizeSlug(ctx.param("slug"));
  const item = await loadPage(slug);
  if (!item) throw notFound("Page not found");
  return ok(toPage(item));
};

/** POST /admin/pages */
const createPage: RouteHandler = async (ctx) => {
  const body = ctx.body();
  const title = requireString(body, "title", { min: 1, max: 140 });
  const slug = normalizeSlug(requireString(body, "slug", { min: 1, max: 100 }));
  const pageType = parsePageType(body.pageType, "landing");
  const existing = await loadPage(slug);
  if (existing) throw badRequest(`Page with slug "${slug}" already exists`);

  const now = new Date().toISOString();
  const status: PageStatus =
    body.status === "published" ? "published" : "draft";
  const seoRaw = (
    typeof body.seo === "object" && body.seo !== null ? body.seo : {}
  ) as Record<string, unknown>;
  const page: PageRecord = {
    slug,
    title,
    pageType,
    status,
    seo: {
      metaTitle: optionalString(seoRaw, "metaTitle", { max: 160 }) ?? title,
      metaDescription:
        optionalString(seoRaw, "metaDescription", { max: 320 }) ?? "",
    },
    sections: body.sections ? parseSections(body.sections) : [],
    createdAt: now,
    updatedAt: now,
    publishedAt: status === "published" ? now : undefined,
  };

  await ddb.send(
    new PutCommand({
      TableName: TABLE_NAME,
      Item: withIndexKeys(page),
    }),
  );
  return created(page);
};

/** PUT /admin/pages/{slug} */
const updatePage: RouteHandler = async (ctx) => {
  const slug = normalizeSlug(ctx.param("slug"));
  const existing = await loadPage(slug);
  if (!existing) throw notFound("Page not found");

  const body = ctx.body();
  const title = optionalString(body, "title", { min: 1, max: 140 }) ?? existing.title;
  const pageType = parsePageType(body.pageType, existing.pageType);
  const seoRaw = (
    typeof body.seo === "object" && body.seo !== null ? body.seo : {}
  ) as Record<string, unknown>;
  const status: PageStatus =
    typeof body.status === "string" &&
    (PAGE_STATUSES as readonly string[]).includes(body.status)
      ? (body.status as PageStatus)
      : existing.status;

  const now = new Date().toISOString();
  const updated: PageRecord = {
    slug,
    title,
    pageType,
    status,
    seo: {
      metaTitle:
        optionalString(seoRaw, "metaTitle", { max: 160 }) ??
        existing.seo.metaTitle,
      metaDescription:
        optionalString(seoRaw, "metaDescription", { max: 320 }) ??
        existing.seo.metaDescription,
    },
    sections:
      body.sections !== undefined
        ? parseSections(body.sections)
        : existing.sections,
    createdAt: existing.createdAt,
    updatedAt: now,
    publishedAt:
      status === "published" ? existing.publishedAt ?? now : undefined,
  };

  await ddb.send(
    new PutCommand({
      TableName: TABLE_NAME,
      Item: withIndexKeys(updated),
    }),
  );
  return ok(updated);
};

/** POST /admin/pages/{slug}/publish */
const publishPage: RouteHandler = async (ctx) => {
  const slug = normalizeSlug(ctx.param("slug"));
  const existing = await loadPage(slug);
  if (!existing) throw notFound("Page not found");

  const body = ctx.body();
  const nextStatus: PageStatus =
    body.status === "draft" ? "draft" : "published";
  const now = new Date().toISOString();
  const updated: PageRecord = {
    ...toPage(existing),
    status: nextStatus,
    updatedAt: now,
    publishedAt:
      nextStatus === "published" ? existing.publishedAt ?? now : undefined,
  };

  await ddb.send(
    new PutCommand({
      TableName: TABLE_NAME,
      Item: withIndexKeys(updated),
    }),
  );
  return ok(updated);
};

/** DELETE /admin/pages/{slug} */
const deletePage: RouteHandler = async (ctx) => {
  const slug = normalizeSlug(ctx.param("slug"));
  if (slug === "home") throw badRequest("The homepage cannot be deleted");
  await ddb.send(
    new DeleteCommand({
      TableName: TABLE_NAME,
      Key: pageKey(slug),
    }),
  );
  return noContent();
};

export const handler = createRouter({
  "GET /public/pages": listPublicPages,
  "GET /public/pages/{slug}": getPublicPage,
  "GET /admin/pages": listAdminPages,
  "GET /admin/pages/{slug}": getAdminPage,
  "POST /admin/pages": createPage,
  "PUT /admin/pages/{slug}": updatePage,
  "POST /admin/pages/{slug}/publish": publishPage,
  "DELETE /admin/pages/{slug}": deletePage,
});
