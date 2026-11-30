---
name: aws-sam-ts-httpapi
description: Build type-safe AWS SAM serverless backends in Node.js 24 and TypeScript using HTTP API (PayloadFormatVersion 2.0), Globals, arm64, default route throttling, Cognito JWT default authorizer, PreTokenGeneration group-to-scope mapping, DynamoDB single-table design, S3 + CloudFront media delivery, SAM policy templates, and standardized samconfig.toml deployments. Use when building, reviewing, or scaffolding grouped Lambda APIs on AWS SAM with TypeScript.
---

# AWS SAM TypeScript HTTP API

Build maintainable, type-safe serverless backends on AWS SAM using `nodejs24.x` on `arm64`, centralized `Globals`, HTTP API v2.0, Cognito JWT authorization with group-derived scopes, single-table DynamoDB, S3 with CloudFront, SAM policy templates, and `samconfig.toml`.

## When to Use

* Scaffolding or refactoring an AWS SAM backend using Node.js 24, TypeScript, and `AWS::Serverless::HttpApi`.
* Grouping related API routes into domain Lambda functions (for example, a course function handling public courses, user courses, and course creation) with per-route JWT scopes.
* Setting up Cognito PreTokenGeneration to emit scopes from user pool groups, enforcing a default JWT authorizer, or configuring default route throttling.
* Implementing single-table DynamoDB access patterns, S3 uploads with CloudFront distribution, SAM policy templates, or environment-standardized `samconfig.toml`.

## Steps

1. **Centralize shared settings in `Globals`:** Configure `Function` defaults (`Runtime: nodejs24.x`, `Architectures: [arm64]`, `Timeout`, `MemorySize`, `Environment` variables, `Tracing: Active`) and `HttpApi` defaults (`PayloadFormatVersion: "2.0"`, `Auth.DefaultAuthorizer: JwtAuthorizer`, `RouteSettings.ThrottlingBurstLimit` and `ThrottlingRateLimit`) in `template.yaml`.
2. **Configure Cognito auth and group scopes:** Create the Cognito User Pool, User Pool Client, and a `PreTokenGeneration` Lambda trigger (`V2_0` event version) that reads `request.groupConfiguration.groupsToOverride` and injects space-delimited group scopes into claims/scopes so the HTTP API `JwtAuthorizer` validates route-level `Scopes`.
3. **Model DynamoDB single-table access:** Define one `AWS::DynamoDB::Table` with `PK` and `SK` (plus `GSI1PK`/`GSI1SK` when needed) and pay-per-request billing. Name entity prefixes and key builders clearly in TypeScript so items never collide.
4. **Provision S3 and CloudFront:** Create a private S3 bucket (`PublicAccessBlockConfiguration` enabled) and a CloudFront distribution with Origin Access Control (`AWS::CloudFront::OriginAccessControl`) serving assets over HTTPS, passing the bucket name and CloudFront domain into Lambda environment variables.
5. **Group APIs into domain functions with scopes:** Group cohesive endpoints under a single `AWS::Serverless::Function` using `Events` of type `HttpApi`. Attach route-specific `Auth.Scopes` and explicitly allow unauthenticated access (`Auth.Authorizer: NONE`) on public routes such as getting public courses.
6. **Apply SAM policy templates and TypeScript safety:** Grant least-privilege data access via `Policies` using SAM policy templates (`DynamoDBCrudPolicy`, `S3CrudPolicy`, etc.) rather than wildcard IAM statements. Enforce strict TypeScript (`strict: true`), validate path/query/body inputs with runtime schemas, and return typed HTTP API v2.0 responses.
7. **Standardize deployments with `samconfig.toml`:** Define named deployment environments (`[default.deploy.parameters]`, `[staging.deploy.parameters]`, `[prod.deploy.parameters]`) specifying `stack_name`, `region`, `s3_prefix`, `capabilities = "CAPABILITY_IAM"`, `confirm_changeset`, and `parameter_overrides`.

## Gotchas

* **Default authorizer blocking public routes:** Setting `Auth.DefaultAuthorizer` on `HttpApi` protects all routes by default. Public endpoints (like public course listing) must explicitly set `Auth: { Authorizer: NONE }` on that route event.
* **JWT scope format mismatch:** HTTP API `JwtAuthorizer` checks space-delimited `scope` strings in the JWT. Ensure the `PreTokenGeneration` trigger formats scopes cleanly as a space-separated string and maps group names predictably.
* **Runtime and architecture drift:** Keep `Runtime: nodejs24.x` and `Architectures: [arm64]` in `Globals.Function` so every function and any compiled native dependencies match the target architecture.
* **DynamoDB single-table key collisions:** Always prefix partition and sort keys with entity names and IDs (such as `COURSE#<id>` and `USER#<userId>#COURSE#<id>`) and validate attributes before writing.
