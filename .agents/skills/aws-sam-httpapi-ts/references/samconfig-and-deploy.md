# samconfig.toml and deployment

## Contents
- Layout
- Environments
- Commands
- CI/CD
- First deploy checklist
- Troubleshooting

## Layout

Each environment has the same four deployment sections; the optional `sync` section is for local
development only:

```toml
version = 0.1

[<env>.global.parameters]    # stack_name, region
[<env>.build.parameters]     # cached, parallel
[<env>.validate.parameters]  # lint = true
[<env>.deploy.parameters]    # capabilities, confirm_changeset, resolve_s3, s3_prefix, parameter_overrides, tags
```

`[default.*]` is the dev environment (what runs when no `--config-env` is given); `[staging.*]` and
`[prod.*]` follow. `[default.sync.parameters]` adds `watch = true` for `sam sync` during development;
staging and prod intentionally have no sync section.

Conventions:
- `stack_name` is `<project>-<env>` and unique per environment (the checker verifies this).
- `capabilities = "CAPABILITY_IAM"` is enough because SAM generates the roles. Add `CAPABILITY_NAMED_IAM` only
  if the template gives IAM roles explicit names, and `CAPABILITY_AUTO_EXPAND` only if it later gains nested
  applications or CloudFormation macros.
- `resolve_s3 = true` lets SAM manage the artifact bucket, so no bucket name to maintain.
- `confirm_changeset = false` for dev, `true` for staging and prod so a human reviews infrastructure changes.
- `parameter_overrides` is one string of space-separated `Key=Value` pairs. It always sets `Stage` and the
  throttling values so the environment's limits are visible in one line.
- The list of tags in `tags` is a separate string of `key=value` pairs and is applied to the stack.

## Environments

Values that normally differ:

| Parameter | dev | staging | prod |
|---|---|---|---|
| `ThrottlingRateLimit` / `ThrottlingBurstLimit` | 20 / 40 | 50 / 100 | 200 / 400 |
| `FunctionMemorySize` | 256 | 256 | 512 |
| `CorsAllowedOrigin` | `*` | staging origin | production origin |
| `LogRetentionDays` | 14 | 30 | 90 |

`IsProd` in the template switches on deletion protection for the table and user pool and point-in-time
recovery for the table. Stack deletes then fail on purpose for prod; turn protection off deliberately first.

Add another environment by copying a block and changing the env name and values; add the name to the
`Stage` parameter's `AllowedValues`.

## Commands

```bash
npm install                              # once, installs esbuild + SDK + types
sam validate --lint                      # template lint (reads [default.validate])
sam build                                # esbuild bundles every function
sam deploy                               # dev
sam deploy --config-env staging
sam deploy --config-env prod
sam sync --watch                         # dev inner loop: pushes code changes in seconds
sam logs --tail --stack-name <stack> --name CoursesFunction
sam delete                               # tear down dev ([default]); never for prod
```

After a deploy, read the stack outputs (`ApiUrl`, `UserPoolId`, `UserPoolClientId`, `HostedUiDomain`,
`TableName`) with `aws cloudformation describe-stacks --stack-name <stack> --query "Stacks[0].Outputs"`.

## CI/CD

A minimal pipeline per environment:

```bash
npm ci
npm run typecheck
python3 scripts/check_conventions.py .
sam validate --lint --config-env <env>
sam build --config-env <env>
sam deploy --config-env <env> --no-confirm-changeset --no-fail-on-empty-changeset
```

Authenticate the runner with short-lived credentials (OIDC role assumption) rather than stored access keys.

## First deploy checklist

1. `npm install`, then the verification steps from SKILL.md.
2. `sam build && sam deploy` for dev.
3. Create a user in the pool, add it to a group, and sign in through the hosted UI.
4. Check the access token has the expected `scope` and `cognito:groups`.
5. Call one public route without a token, one protected route with, and one route that should return 403.
6. Update `CallbackUrl`/`LogoutUrl`/`CorsAllowedOrigin` per environment to the real front-end URLs.

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| `sam build` cannot find esbuild | Run `npm install` at the project root |
| Every protected route returns 401 | Wrong issuer/audience, expired token, or header not `Authorization: Bearer ...` |
| Every protected route returns 403 | ID token sent instead of access token, or the user's token predates a group change |
| 403 only for one group | Scope missing from `GROUP_SCOPES`, or the group name does not match the Cognito group |
| Sign-in fails after deploying the trigger | Pre-token function throws or times out (5s); check its CloudWatch logs |
| `Circular dependency between resources` | The pre-token function or `Globals.Function` references the user pool |
| `Unresolved resource dependencies` for `AppTable` in Globals | The resource was renamed; keep `TABLE_NAME` pointing at the real logical ID |
| Throttled with 429 under load | Raise the environment's `ThrottlingRateLimit`/`ThrottlingBurstLimit` in `samconfig.toml` |
| Domain prefix error on the pool domain | The project slug contains `aws`, `amazon` or `cognito`, or the prefix is taken |
