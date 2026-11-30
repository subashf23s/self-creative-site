---
name: aws-sam-httpapi-ts
description: Scaffold and extend an AWS SAM serverless backend in TypeScript on Node.js 24 (arm64) with an API Gateway HTTP API (payload format 2.0), a default Cognito JWT authorizer, a pre-token-generation Lambda that maps Cognito groups to OAuth scopes, per-route scopes, SAM policy templates, throttling through default route settings, shared settings in Globals, one Lambda per group of APIs (courses, users, orders...), and a standardized samconfig.toml for dev/staging/prod. Use this whenever the user mentions AWS SAM, template.yaml, samconfig.toml, sam deploy, serverless backend, HTTP API plus Lambda, Cognito groups or scopes, JWT authorizer, pre token generation, or wants a new Lambda API group or route added to such a project, even if they never say "skill" or name every convention.
---

# AWS SAM HTTP API backend (TypeScript, Node.js 24, arm64)

This skill produces a ready-to-deploy backend and keeps every later change consistent with the same
conventions. The conventions come from one stack the user specified; the template under
`assets/project-template/` is the executable version of them, so prefer copying and adapting it over
writing SAM YAML from memory.

## The conventions (and why each exists)

| Convention | Where it lives | Why |
|---|---|---|
| Runtime `nodejs24.x`, `arm64` | `Globals.Function` | One place to bump the runtime; arm64 is cheaper and faster on Lambda |
| All shared function settings (memory, timeout, tracing, log format, env vars, tags) | `Globals.Function` | Functions then contain only what is unique to them |
| API-wide CORS, access logs, tags, **throttling** | `Globals.HttpApi` (`DefaultRouteSettings`) | Throttling applies to every route without repeating it per route |
| HTTP API, **payload format 2.0** | every `HttpApi` event sets `PayloadFormatVersion: "2.0"` | Explicit, so the event shape (`routeKey`, `rawPath`, `requestContext.authorizer.jwt`) never depends on a default |
| **Default JWT authorizer** (Cognito) | `HttpApi.Auth.DefaultAuthorizer` | Secure by default; a route is public only if it says `Authorizer: NONE` |
| Scopes per route | `Auth.AuthorizationScopes` on each event | The API itself rejects callers before Lambda runs (403) |
| Groups become scopes at sign-in | `PreTokenGenerationFunction` (trigger `V2_0`) + `src/shared/scopes.ts` | Permissions are managed by group membership, not hardcoded per user |
| SAM **policy templates** only | `Policies:` on each function | Least privilege with less YAML than raw IAM statements |
| One Lambda per **group of APIs** | `src/functions/<group>/index.ts` + router on `routeKey` | Fewer cold starts and deployments than one-function-per-route, still isolated per domain |
| esbuild bundling | `Metadata.BuildMethod: esbuild` | TypeScript builds with no separate compile step |
| `samconfig.toml` with identical sections per environment | project root | `sam deploy --config-env prod` is the only command anyone needs to remember |

## Workflow

### 1. New project

Ask only for what is missing: a project slug (lower case, hyphens, no "aws"/"amazon"/"cognito") and the AWS
region. Default the region to `ap-south-1` if the user gives none, and say so. Then:

```bash
python3 <skill-dir>/scripts/scaffold.py --name <slug> --region <region> --out <target-dir>
```

This copies the template, substitutes the placeholders, and puts `check_conventions.py` and `add_group.py`
into the project's `scripts/` folder. Afterwards:

1. Adapt the sample domain (courses/users) to what the user actually needs: rename or replace the groups,
   scopes, and Cognito groups. Keep the structure; change the nouns.
2. Run the checks in [Verification](#verification).
3. Give the user the route/scope table that `check_conventions.py` prints plus the deploy commands.

### 2. Add a group of APIs

One Lambda per group, e.g. `orders` = list public orders, my orders, create order. Use the generator so the
YAML stays uniform:

```bash
python3 scripts/add_group.py --name orders --table crud \
  --route "GET /orders/public :: public" \
  --route "GET /orders/mine :: orders:read" \
  --route "POST /orders :: orders:write"
```

Then, because the generator cannot decide your permission model, finish by hand:

- Define each new scope in `src/shared/scopes.ts` (`SCOPES`) and grant it to groups (`GROUP_SCOPES`, or
  `BASELINE_SCOPES` if every signed-in user should have it).
- Replace the handler stubs; add ownership checks where "mine" semantics matter.
- Choose the narrowest policy template (`--table read|write|crud|none`).

Read [references/function-groups.md](references/function-groups.md) for how to decide what belongs in one
group, naming rules, route-vs-resource authorization, and DynamoDB key patterns.

### 3. Change who can do what

Permissions are two pieces that must agree: the scopes a route requires (`template.yaml`) and the scopes a
group receives (`src/shared/scopes.ts`). Change both, redeploy, and remind the user that existing sessions
keep their old scopes until the next sign-in or token refresh. Details and the scope/claim pitfalls are in
[references/auth-and-pretoken.md](references/auth-and-pretoken.md).

### 4. Environments and deploys

Everything is driven by `samconfig.toml`: `sam build && sam deploy` (dev), `--config-env staging`,
`--config-env prod`. Per-environment values (throttling, memory, CORS origin, log retention) go in
`parameter_overrides`, never in `template.yaml`. See
[references/samconfig-and-deploy.md](references/samconfig-and-deploy.md).

## Rules that prevent the usual breakage

- **Every HttpApi event** needs `ApiId: !Ref HttpApi`, `PayloadFormatVersion: "2.0"` (a quoted string) and
  either `AuthorizationScopes` or `Authorizer: NONE`. A route with neither silently inherits the default
  authorizer with no scope check, which is almost never intended.
- **Multiple scopes on one route mean "any one of them"**, not all of them.
- **Clients must send the access token**, not the ID token. Scopes are added to the access token only.
- **The pre-token function must not reference the user pool** (directly or through `Globals.Function`
  environment variables). The pool already references the function, so that would be a CloudFormation
  cycle. Pass pool-specific data through the event instead.
- **CloudFormation does not support YAML anchors**, so the small `Metadata` block repeats per function.
- **Node.js 24 handlers must be `async`**; callback-style handlers are no longer supported.
- Do not hand-write IAM `Statement` blocks when a SAM policy template exists
  (see the table in [references/template-yaml.md](references/template-yaml.md)).
- Keep `$default` as the API stage (no stage prefix in URLs); the environment is the stack, not a stage.
- Never log tokens, emails, or request bodies.

## Verification

Run these in order and fix failures before presenting the result.

1. `python3 scripts/check_conventions.py .` checks runtime/arch in Globals, throttling in
   `DefaultRouteSettings`, default JWT authorizer, `PayloadFormatVersion`, scopes on every protected
   route, public routes explicit, policy templates, pre-token trigger version/tier/cycle,
   scope names against `scopes.ts`, and samconfig sections per environment.
2. `npm install && npm run typecheck`. If there is no network, say the typecheck was not run rather than
   skipping silently.
3. `sam validate --lint`, then `sam build` when the SAM CLI is available. If it is not, say plainly that
   the template was linted by the convention checker but not validated by SAM/CloudFormation, because
   the checker cannot catch every schema error.

## Bundled files

- `assets/project-template/`: the full project (template.yaml, samconfig.toml, package.json, tsconfig,
  `src/shared`, courses/users/pre-token functions, sample events, README). Treat it as the source of truth
  for syntax.
- `scripts/scaffold.py`: create a project. `scripts/add_group.py`: add a function group.
  `scripts/check_conventions.py`: lint a project (`--json` for machine output).
- `references/template-yaml.md`: anatomy of `template.yaml`, policy templates, esbuild settings.
- `references/auth-and-pretoken.md`: JWT authorizer, scope model, the V2 trigger event and response.
- `references/function-groups.md`: grouping rules, route/scope naming, ownership checks, data model.
- `references/samconfig-and-deploy.md`: environments, commands, CI, troubleshooting.
