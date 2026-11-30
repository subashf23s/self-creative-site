import { GetCommand, PutCommand } from "@aws-sdk/lib-dynamodb";
import { ddb, TABLE_NAME } from "../../shared/dynamo";
import { ok } from "../../shared/http";
import { createRouter, type RouteHandler } from "../../shared/router";
import { optionalString, requireString } from "../../shared/validation";

interface ProfileItem {
  pk: string;
  sk: string;
  displayName: string;
  bio: string;
  updatedAt: string;
}

const profileKey = (sub: string) => ({ pk: `USER#${sub}`, sk: "PROFILE" });

/** GET /users/me (scope users:read) */
const getMyProfile: RouteHandler = async (ctx) => {
  const { sub, groups, scopes } = ctx.requireAuth();
  const res = await ddb.send(new GetCommand({ TableName: TABLE_NAME, Key: profileKey(sub) }));
  const item = res.Item as ProfileItem | undefined;
  return ok({
    id: sub,
    groups,
    scopes,
    profile: item
      ? { displayName: item.displayName, bio: item.bio, updatedAt: item.updatedAt }
      : null,
  });
};

/** PUT /users/me (scope users:write). Users can only ever write their own profile (key comes from the token). */
const updateMyProfile: RouteHandler = async (ctx) => {
  const { sub } = ctx.requireAuth();
  const body = ctx.body();
  const item: ProfileItem = {
    ...profileKey(sub),
    displayName: requireString(body, "displayName", { min: 1, max: 80 }),
    bio: optionalString(body, "bio", { max: 500 }) ?? "",
    updatedAt: new Date().toISOString(),
  };
  await ddb.send(new PutCommand({ TableName: TABLE_NAME, Item: item }));
  return ok({ displayName: item.displayName, bio: item.bio, updatedAt: item.updatedAt });
};

export const handler = createRouter({
  "GET /users/me": getMyProfile,
  "PUT /users/me": updateMyProfile,
});
