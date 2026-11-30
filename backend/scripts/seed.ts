import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";
import { DEFAULT_PAGES, DEFAULT_SITE_SETTINGS } from "../src/shared/seed-data";

const tableName = process.env.TABLE_NAME;
if (!tableName) {
  console.error("Usage: TABLE_NAME=<AppTable> npx tsx scripts/seed.ts");
  process.exit(1);
}

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}), {
  marshallOptions: { removeUndefinedValues: true },
});

async function main() {
  await ddb.send(
    new PutCommand({
      TableName: tableName,
      Item: { pk: "SITE#CONFIG", sk: "SETTINGS", ...DEFAULT_SITE_SETTINGS },
    }),
  );
  console.log("Seeded SITE#CONFIG");

  for (const page of DEFAULT_PAGES) {
    await ddb.send(
      new PutCommand({
        TableName: tableName,
        Item: {
          pk: `PAGE#${page.slug}`,
          sk: "META",
          gsi1pk: `PAGES#${page.status}`,
          gsi1sk: `${page.pageType}#${page.slug}`,
          ...page,
        },
      }),
    );
    console.log(`Seeded PAGE#${page.slug} (${page.status})`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
