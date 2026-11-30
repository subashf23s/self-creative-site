import { randomUUID } from "node:crypto";
import { PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { ddb, TABLE_NAME } from "../../shared/dynamo";
import { created, ok } from "../../shared/http";
import { createRouter, type RouteHandler } from "../../shared/router";
import type { ContactSubmission } from "../../shared/types";
import { optionalString, requireString } from "../../shared/validation";

interface SubmissionItem extends ContactSubmission {
  pk: string;
  sk: string;
  gsi1pk: string;
  gsi1sk: string;
}

const SUBMISSIONS_PK = "CONTACT#SUBMISSIONS";

/** POST /public/contact */
const submitContact: RouteHandler = async (ctx) => {
  const body = ctx.body();
  const id = randomUUID();
  const createdAt = new Date().toISOString();
  const submission: ContactSubmission = {
    id,
    name: requireString(body, "name", { min: 1, max: 120 }),
    email: requireString(body, "email", { min: 3, max: 180 }),
    company: optionalString(body, "company", { max: 120 }),
    subject: requireString(body, "subject", { min: 1, max: 160 }),
    message: requireString(body, "message", { min: 1, max: 4000 }),
    createdAt,
  };

  const item: SubmissionItem = {
    ...submission,
    pk: `CONTACT#${id}`,
    sk: "SUBMISSION",
    gsi1pk: SUBMISSIONS_PK,
    gsi1sk: `${createdAt}#${id}`,
  };

  await ddb.send(new PutCommand({ TableName: TABLE_NAME, Item: item }));
  return created(submission);
};

/** GET /admin/submissions */
const listSubmissions: RouteHandler = async () => {
  const res = await ddb.send(
    new QueryCommand({
      TableName: TABLE_NAME,
      IndexName: "GSI1",
      KeyConditionExpression: "#pk = :pk",
      ExpressionAttributeNames: { "#pk": "gsi1pk" },
      ExpressionAttributeValues: { ":pk": SUBMISSIONS_PK },
      ScanIndexForward: false,
    }),
  );

  const items = ((res.Items as SubmissionItem[] | undefined) ?? []).map(
    ({ id, name, email, company, subject, message, createdAt }) => ({
      id,
      name,
      email,
      company,
      subject,
      message,
      createdAt,
    }),
  );
  return ok({ items });
};

export const handler = createRouter({
  "POST /public/contact": submitContact,
  "GET /admin/submissions": listSubmissions,
});
