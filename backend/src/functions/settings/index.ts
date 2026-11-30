import { GetCommand, PutCommand } from "@aws-sdk/lib-dynamodb";
import { ddb, TABLE_NAME } from "../../shared/dynamo";
import { ok } from "../../shared/http";
import { createRouter, type RouteHandler } from "../../shared/router";
import { DEFAULT_SITE_SETTINGS } from "../../shared/seed-data";
import type { SiteSettings } from "../../shared/types";
import { optionalString } from "../../shared/validation";

const SETTINGS_KEY = { pk: "SITE#CONFIG", sk: "SETTINGS" };

function stripKeys(item: Record<string, unknown>): SiteSettings {
  const {
    brandName,
    tagline,
    accentColor,
    navLinks,
    headerCtaLabel,
    headerCtaHref,
    footerDescription,
    footerColumns,
    legalLinks,
    copyrightText,
    updatedAt,
  } = item as unknown as SiteSettings;
  return {
    brandName,
    tagline,
    accentColor,
    navLinks,
    headerCtaLabel,
    headerCtaHref,
    footerDescription,
    footerColumns,
    legalLinks,
    copyrightText,
    updatedAt,
  };
}

/** GET /public/settings */
const getPublicSettings: RouteHandler = async () => {
  const res = await ddb.send(
    new GetCommand({ TableName: TABLE_NAME, Key: SETTINGS_KEY }),
  );
  if (!res.Item) return ok(DEFAULT_SITE_SETTINGS);
  return ok(stripKeys(res.Item));
};

/** PUT /admin/settings */
const updateSettings: RouteHandler = async (ctx) => {
  const res = await ddb.send(
    new GetCommand({ TableName: TABLE_NAME, Key: SETTINGS_KEY }),
  );
  const current = res.Item ? stripKeys(res.Item) : DEFAULT_SITE_SETTINGS;
  const body = ctx.body();

  const updated: SiteSettings = {
    brandName:
      optionalString(body, "brandName", { min: 1, max: 100 }) ?? current.brandName,
    tagline: optionalString(body, "tagline", { max: 240 }) ?? current.tagline,
    accentColor:
      optionalString(body, "accentColor", { max: 32 }) ??
      current.accentColor,
    navLinks: Array.isArray(body.navLinks)
      ? (body.navLinks as SiteSettings["navLinks"])
      : current.navLinks,
    headerCtaLabel:
      optionalString(body, "headerCtaLabel", { max: 60 }) ??
      current.headerCtaLabel,
    headerCtaHref:
      optionalString(body, "headerCtaHref", { max: 140 }) ??
      current.headerCtaHref,
    footerDescription:
      optionalString(body, "footerDescription", { max: 400 }) ??
      current.footerDescription,
    footerColumns: Array.isArray(body.footerColumns)
      ? (body.footerColumns as SiteSettings["footerColumns"])
      : current.footerColumns,
    legalLinks: Array.isArray(body.legalLinks)
      ? (body.legalLinks as SiteSettings["legalLinks"])
      : current.legalLinks,
    copyrightText:
      optionalString(body, "copyrightText", { max: 140 }) ??
      current.copyrightText,
    updatedAt: new Date().toISOString(),
  };

  await ddb.send(
    new PutCommand({
      TableName: TABLE_NAME,
      Item: { ...SETTINGS_KEY, ...updated },
    }),
  );
  return ok(updated);
};

export const handler = createRouter({
  "GET /public/settings": getPublicSettings,
  "PUT /admin/settings": updateSettings,
});
