# Anatomy of template.yaml

Read this when editing `template.yaml` beyond adding a group, or when explaining why something is where it is.

## Contents
- Section order
- Globals: what goes where
- The HttpApi resource
- Events: the three shapes
- SAM policy templates
- esbuild metadata
- Things CloudFormation will reject

## Section order

`Parameters` (per-environment values) -> `Conditions` (`IsProd`) -> `Globals` -> `Resources` (API, log group,
table, Cognito, pre-token function, function groups) -> `Outputs`. New function groups go above the
`# <<< FUNCTION GROUPS END <<<` marker; `scripts/add_group.py` relies on it.

## Globals: what goes where

`Globals.Function` holds the scaffold defaults: `Runtime: nodejs24.x`, `Architectures: [arm64]`, `MemorySize`, `Timeout`,
`Tracing: Active`, JSON `LoggingConfig`, shared environment variables (`NODE_OPTIONS=--enable-source-maps`,
`STAGE`, `TABLE_NAME`) and tags. Use only settings genuinely shared by the functions. Existing projects
may use different runtimes, architectures, and environment values.

`Globals.HttpApi` supports only `AccessLogSettings`, `Auth`, `PropagateTags`, `StageVariables`, and `Tags`.
Keep API-level `CorsConfiguration` and `DefaultRouteSettings` on the explicit `AWS::Serverless::HttpApi`
resource. `DefaultRouteSettings` is where this scaffold configures throttling:

```yaml
DefaultRouteSettings:
  ThrottlingRateLimit: !Ref ThrottlingRateLimit   # requests per second, steady state
  ThrottlingBurstLimit: !Ref ThrottlingBurstLimit # burst capacity
  DetailedMetricsEnabled: true
```

Override a single route only when it truly differs, via `RouteSettings` on the API or the event.

Not in Globals: `CorsConfiguration`, `DefaultRouteSettings`, and `Events`. `Auth` is supported globally,
but by convention in this project it stays on the `HttpApi` resource.
The authorizer refers to the user pool and its client, so it stays on the `HttpApi` resource where those
references are visible next to the API they protect.

For a policy template not listed below, check the official SAM policy template list before writing IAM.

## Optional private media delivery

The bundled project does not create an S3 bucket or CloudFront distribution. Add them only when the
project needs media delivery. Keep S3 Block Public Access enabled, configure CloudFront Origin Access
Control to always sign S3 origin requests, and add a bucket policy restricted to that distribution.
OAC alone does not grant bucket access. Keep any Lambda upload permission separate and limited to the
required bucket prefix and write actions.

```yaml
MediaBucketPolicy:
  Type: AWS::S3::BucketPolicy
  Properties:
    Bucket: !Ref MediaBucket
    PolicyDocument:
      Version: "2012-10-17"
      Statement:
        - Effect: Allow
          Principal:
            Service: cloudfront.amazonaws.com
          Action: s3:GetObject
          Resource: !Sub "${MediaBucket.Arn}/*"
          Condition:
            StringEquals:
              AWS:SourceArn: !Sub "arn:${AWS::Partition}:cloudfront::${AWS::AccountId}:distribution/${MediaDistribution}"
```

For the supported Globals property list, refer to the current
[AWS SAM Globals documentation](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/sam-specification-template-anatomy-globals.html).

## The HttpApi resource

```yaml
HttpApi:
  Type: AWS::Serverless::HttpApi
  Properties:
    CorsConfiguration:
      AllowOrigins: [!Ref CorsAllowedOrigin]
      AllowMethods: [GET, POST, PUT, PATCH, DELETE, OPTIONS]
      AllowHeaders: [authorization, content-type]
    DefaultRouteSettings:
      ThrottlingRateLimit: !Ref ThrottlingRateLimit
      ThrottlingBurstLimit: !Ref ThrottlingBurstLimit
      DetailedMetricsEnabled: true
    Auth:
      DefaultAuthorizer: CognitoJwt
      Authorizers:
        CognitoJwt:
          IdentitySource: $request.header.Authorization
          JwtConfiguration:
            issuer: !GetAtt UserPool.ProviderURL   # lower-case keys are required here
            audience: [!Ref UserPoolClient]
```

No `StageName` means the `$default` stage, so URLs have no `/dev` prefix and environments are separate
stacks. Cognito access tokens carry `client_id` instead of `aud`; API Gateway's JWT authorizer accepts either,
so the app client ID in `audience` is correct.

## Events: the three shapes

```yaml
# Public
Auth: { Authorizer: NONE }

# Protected (inherits the default authorizer; token needs ANY ONE listed scope)
Auth:
  AuthorizationScopes: [courses:write, courses:admin]
```

Every event also has `ApiId: !Ref HttpApi`, `Path`, `Method`, and `PayloadFormatVersion: "2.0"`.
Static routes beat parameterised ones, so `GET /courses/mine` and `GET /courses/{courseId}` coexist.

## SAM policy templates

Prefer these in `Policies:` when they grant no more access than the handler needs. If a template is too
broad or no template fits, use a specific IAM statement and document the exception; the convention
checker reports inline policies for review. Parameters shown are the usual ones.

| Need | Template |
|---|---|
| Read a DynamoDB table (and its indexes) | `DynamoDBReadPolicy: { TableName: !Ref AppTable }` |
| Write to a table | `DynamoDBWritePolicy: { TableName: !Ref AppTable }` |
| Read + write + delete | `DynamoDBCrudPolicy: { TableName: !Ref AppTable }` |
| Read an S3 bucket | `S3ReadPolicy: { BucketName: !Ref Bucket }` |
| Read/write objects in a bucket | `S3CrudPolicy: { BucketName: !Ref Bucket }` |
| Send to an SQS queue | `SQSSendMessagePolicy: { QueueName: !GetAtt Queue.QueueName }` |
| Publish to SNS | `SNSPublishMessagePolicy: { TopicName: !GetAtt Topic.TopicName }` |
| Read SSM parameters under a name | `SSMParameterReadPolicy: { ParameterName: myapp/dev/* }` |
| Read a Secrets Manager secret | `AWSSecretsManagerGetSecretValuePolicy: { SecretArn: !Ref Secret }` |

Prefer the narrowest template that covers the code (the users group uses Read + Write rather than Crud
because it never deletes). If no template fits, add one inline `Statement` with a specific resource and
action list and say why; `check_conventions.py` will flag it so the exception is visible.

## esbuild metadata

```yaml
Metadata:
  BuildMethod: esbuild
  BuildProperties:
    Minify: true
    Target: es2022
    Sourcemap: true
    EntryPoints:
      - index.ts
```

`CodeUri` is the group folder and `EntryPoints` is relative to it. Imports from `src/shared` outside
`CodeUri` are bundled by esbuild, which resolves them from disk, and `node_modules` is found by walking up
from the importing file. Runtime stack traces map back to TypeScript because `NODE_OPTIONS` enables source
maps. The AWS SDK v3 is bundled (not marked external) so the deployed version is the one in `package-lock.json`.

If `sam build` reports that esbuild is missing, run `npm install` at the project root first.

## Things CloudFormation will reject

- YAML anchors/aliases and merge keys.
- Unsupported properties under `Globals.HttpApi`, including `CorsConfiguration` and `DefaultRouteSettings`.
- A quoted-number mismatch: `PayloadFormatVersion: 2.0` parses as a float; write `"2.0"`.
- A circular dependency between the user pool and the pre-token function (see SKILL.md rules).
- A Cognito domain prefix containing `aws`, `amazon` or `cognito`.
- `UserPoolTier: LITE` together with trigger `V2_0`.
