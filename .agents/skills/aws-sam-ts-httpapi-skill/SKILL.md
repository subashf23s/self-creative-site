---
name: aws-sam-ts-httpapi
description: Design, scaffold, implement, or review TypeScript backends on AWS SAM. Use for Lambda HTTP APIs, Cognito JWT authorization, DynamoDB, or S3 and CloudFront integrations; adapt architecture, runtime, permissions, and deployment settings to each project's requirements.
---

# AWS SAM TypeScript HTTP API

Use this skill as a set of implementation patterns, not as a mandatory architecture. Start from the existing repository and add only the AWS services and conventions the project needs.

## When to Use

- Building or reviewing an AWS SAM backend with TypeScript and API Gateway HTTP APIs.
- Adding Lambda routes, JWT authorization, DynamoDB access, or private S3 media delivery through CloudFront.
- Scaffolding or refining a serverless API while preserving an existing project's runtime, package manager, and deployment conventions.

For REST API-only features, non-SAM infrastructure, or another language/runtime, use the project's established approach instead of forcing this template.

## Workflow

1. **Inspect the project and requirements.** Read the existing SAM template, package manifest, TypeScript settings, tests, and deployment config. Identify required routes, public/private access, data access patterns, media needs, supported AWS regions, and deployment environments before choosing resources.
2. **Choose the smallest suitable architecture.** Use an HTTP API when its feature set meets the requirements. Add Cognito, DynamoDB, or S3/CloudFront only when requested or justified. Treat Node.js 24 and arm64 in the sample as adjustable defaults; verify runtime support and native dependency compatibility for the target region and build environment.
3. **Configure SAM using supported properties.** Put shared Lambda properties in `Globals.Function`. Use a declared `AWS::Serverless::HttpApi` resource for API-wide authorizers and `DefaultRouteSettings`; `Globals.HttpApi` supports only a subset of HTTP API properties and does not support `RouteSettings` or `PayloadFormatVersion`. HTTP API payload format defaults to `2.0`; if setting it explicitly, follow SAM's requirement for an inline `DefinitionBody`.
4. **Design authorization deliberately.** Configure a JWT authorizer with the intended issuer and audience. Set route-level `Auth.Authorizer: NONE` only for intentionally public routes. Use `Auth.AuthorizationScopes` for protected routes, and authorize from access-token scopes rather than trusting client-supplied identity or role fields.
5. **Implement real handlers.** Validate path, query, and body inputs at runtime; handle malformed JSON and unsupported routes explicitly; derive identity from verified authorizer claims. Do not return empty data or success-shaped records when persistence or business behavior is still a stub. Use typed API Gateway v2 responses and project-standard schema validation.
6. **Grant least-privilege permissions.** Give each function only the actions and resources it uses. SAM policy templates are convenient but may grant broader access than a handler needs; inspect the expanded policy and use a narrower template or explicit IAM statement when appropriate. Keep data-access policy off functions that do not access that data.
7. **Add optional data and media resources with their access controls.** For DynamoDB, define access patterns before selecting partition/sort keys or adding indexes. For a private S3 origin, use CloudFront Origin Access Control and a bucket policy restricted to the distribution ARN. Give upload functions separate, prefix-scoped S3 write access only if uploads are part of the feature.
8. **Make deployment configuration project-specific.** Keep stack names, regions, stages, parameter overrides, and deployment approval behavior consistent with the project. Do not copy sample account, region, or stage settings without confirming they are appropriate.
9. **Validate before handoff.** Run `sam validate --lint`, `sam build`, focused tests, and the project's type-check/lint commands. Review the transformed template and IAM policies; use a CloudFormation change set before deploying to a shared or production environment.

## Template Files

- [`templates/sam-template.yaml`](./templates/sam-template.yaml) is a combined example. Cognito, DynamoDB, and S3/CloudFront are optional components; remove unused resources, references, and permissions together.
- [`templates/ts-handlers.md`](./templates/ts-handlers.md) contains a Cognito trigger example and an intentionally unimplemented route scaffold.
- [`templates/samconfig.md`](./templates/samconfig.md) shows example default, staging, and production profiles. Replace its region, stack names, and deployment values.

After changing these examples, check that the frontmatter has a skill `name` and task-triggering `description`, every linked template exists, route scopes match the Cognito scope map, and deployment profile stages match the template's allowed `StageName` values. Validate the SAM YAML with `sam validate --lint` and parse any edited TOML configuration.

## Cognito JWT Scopes

Use Cognito's pre-token-generation trigger only when group-derived scopes are needed. For access-token customization, configure `PreTokenGenerationConfig` with `LambdaVersion: V2_0` or `V3_0` as appropriate; V2 access-token customization has user-pool feature-plan requirements. Grant Cognito permission to invoke the Lambda.

Map trusted user-pool groups to the minimum required scopes and return them under `claimsAndScopeOverrideDetails.accessTokenGeneration.scopesToAdd`. API Gateway HTTP API JWT authorizers check scopes on the access token. Do not put an access-token `scope` value into the ID token or overwrite the user's group configuration when only adding scopes.

## Gotchas

- **Global HTTP API properties:** `Globals.HttpApi` supports a limited set of properties. Configure API-wide throttling with `DefaultRouteSettings` on an explicit `AWS::Serverless::HttpApi`, or configure individual routes with event `RouteSettings`.
- **Route scopes:** In a SAM `HttpApi` function event, the property is `Auth.AuthorizationScopes` (not `Auth.Scopes`). Public routes must explicitly override the default authorizer.
- **Cognito v2 events:** Access-token scope customization requires a supported user-pool tier and a V2/V3 trigger configuration. A function's TypeScript event type alone does not configure Cognito to send that version.
- **Private S3 origins:** OAC does not by itself grant CloudFront access. Add an S3 bucket policy allowing the CloudFront service principal only for the intended distribution; keep S3 Block Public Access enabled.
- **Starter code:** The accompanying handler template is route wiring only. Implement validation, persistence, authorization checks, and meaningful error handling before exposing it as a working API.
- **DynamoDB single-table keys:** Use clear entity prefixes and stable IDs (for example, `COURSE#<id>` and `USER#<userId>#COURSE#<id>`). Confirm each query can be served by its key or a defined index; do not assume one table is appropriate for every workload.
