---
name: aws-sam-httpapi-ts
description: Scaffold a TypeScript AWS SAM HTTP API backend from the bundled Cognito/DynamoDB template, or make focused changes to an existing TypeScript SAM API. Use for project setup or route, authorization, and data changes; adapt to repository requirements instead of imposing scaffold defaults.
---

# AWS SAM HTTP API backend (TypeScript, Node.js 24, arm64)

The bundled project under `assets/project-template/` is a concrete starting point, not a universal
architecture. Use it for new projects when its choices fit. For existing projects, inspect and preserve
their runtime, architecture, authorization, data model, naming, and deployment conventions; make the
smallest change that satisfies the request.

## The conventions (and why each exists)

| Convention | Where it lives | Why |
|---|---|---|
| Runtime `nodejs24.x`, `arm64` | `Globals.Function` | Defaults in this scaffold; select a runtime and architecture supported by the project and its dependencies |
| Shared function settings (memory, timeout, tracing, log format, env vars, tags) | `Globals.Function` | Use only for values genuinely shared by these functions |
| API-wide CORS, access logs, tags, **throttling** | `AWS::Serverless::HttpApi` resource properties | Keep API resource settings on the API; only use supported properties in `Globals.HttpApi` |
| HTTP API, **payload format 2.0** | every scaffold `HttpApi` event sets `PayloadFormatVersion: "2.0"` | Makes the expected event shape explicit in this scaffold |
| **Default JWT authorizer** (Cognito) | `HttpApi.Auth.DefaultAuthorizer` | Secure by default; a route is public only if it says `Authorizer: NONE` |
| Scopes per route | `Auth.AuthorizationScopes` on each event | The API itself rejects callers before Lambda runs (403) |
| Groups become scopes at sign-in | `PreTokenGenerationFunction` (trigger `V2_0`) + `src/shared/scopes.ts` | Permissions are managed by group membership, not hardcoded per user |
| Narrow SAM policy template when suitable; specific IAM policy otherwise | `Policies:` on each function | Templates can be broader than a handler needs; choose least privilege |
| One Lambda per **group of APIs** | `src/functions/<group>/index.ts` + router on `routeKey` | Fewer cold starts and deployments than one-function-per-route, still isolated per domain |
| esbuild bundling | `Metadata.BuildMethod: esbuild` | TypeScript builds with no separate compile step |
| `samconfig.toml` with common deploy sections per environment | project root | `sam deploy --config-env prod` selects the intended profile |

## Workflow

### 1. New project

Ask only for what is missing: a project slug (lower case, hyphens, no "aws"/"amazon"/"cognito") and the AWS
region. Use the user's configured/project region when clear; otherwise confirm it rather than silently
assuming the template's sample region. Then:

Before using the full template, confirm its Cognito, DynamoDB single-table, route grouping, and deployment
choices fit the request. If they do not, adapt or omit those components instead of presenting the bundled
stack as a universal starting point.

```bash
python3 <skill-dir>/scripts/scaffold.py --name <slug> --region <region> --out <target-dir>
```

This copies the template, substitutes the placeholders, and puts `check_conventions.py` and `add_group.py`
into the project's `scripts/` folder. Afterwards:

1. Adapt the sample domain (courses/users) to what the user actually needs: rename or replace the groups,
   scopes, and Cognito groups. Keep the structure; change the nouns.
2. Install checker prerequisites with `python3 -m pip install -r requirements-dev.txt`.
3. Run the checks in [Verification](#verification).
4. Give the user the route/scope table that `check_conventions.py` prints plus the deploy commands.

### 2. Existing project

Before editing an existing SAM project, inspect its template, package manifest, TypeScript settings,
tests, and deployment config. Keep its runtime, architecture, API type, authorizer, data model, naming,
and deployment profile unless the user asks to change them. Do not copy the full bundled template over
an existing project or add Cognito/DynamoDB conventions just because they are in the scaffold.

Use the bundled references as patterns, adapt only the relevant resource or handler, and run the
project's targeted checks. Use `check_conventions.py` only when the project intentionally follows this
skill's conventions; a failure against a different architecture is not a reason to rewrite that
architecture.

### 3. Add a group of APIs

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

### 4. Change who can do what

Permissions are two pieces that must agree: the scopes a route requires (`template.yaml`) and the scopes a
group receives (`src/shared/scopes.ts`). Change both, redeploy, and remind the user that existing sessions
keep their old scopes until the next sign-in or token refresh. Details and the scope/claim pitfalls are in
[references/auth-and-pretoken.md](references/auth-and-pretoken.md).

### 5. Environments and deploys

Everything is driven by `samconfig.toml`: `sam build && sam deploy` (dev), `--config-env staging`,
`--config-env prod`. Per-environment values (throttling, memory, CORS origin, log retention) go in
`parameter_overrides`, never in `template.yaml`. See
[references/samconfig-and-deploy.md](references/samconfig-and-deploy.md).

## Rules that prevent the usual breakage

- **In the bundled template, every HttpApi event** needs `ApiId: !Ref HttpApi`,
  `PayloadFormatVersion: "2.0"` (a quoted string), and either `AuthorizationScopes` or
  `Authorizer: NONE`. A route with neither silently inherits the default authorizer with no scope check,
  which is almost never intended.
- **Multiple scopes on one route mean "any one of them"**, not all of them.
- **Clients must send the access token**, not the ID token. Scopes are added to the access token only.
- **The pre-token function must not reference the user pool** (directly or through `Globals.Function`
  environment variables). The pool already references the function, so that would be a CloudFormation
  cycle. Pass pool-specific data through the event instead.
- **CloudFormation does not support YAML anchors**, so the small `Metadata` block repeats per function.
- **For the bundled Node.js 24 runtime, handlers must be `async`**; callback-style handlers are not
  supported.
- Prefer the narrowest suitable SAM policy template. If none is narrow enough, use a specific IAM
  statement and explain the exception; the convention checker reports inline policies for review.
- The scaffold uses `$default` as the API stage (no stage prefix in URLs); environments are separate stacks.
- Never log tokens, emails, or request bodies.

## Verification

Run these in order and fix failures before presenting the result.

1. `python3 scripts/check_conventions.py .` checks runtime/arch in Globals, throttling in the explicit
   API resource's `DefaultRouteSettings`, default JWT authorizer, `PayloadFormatVersion`, scopes on every
   protected route, public routes explicit, policy templates, pre-token trigger version/tier/cycle,
   scope names against `scopes.ts`, and samconfig sections per environment. Install its prerequisites
   first with `python3 -m pip install -r requirements-dev.txt` (Python 3.11+).
2. `npm install && npm run typecheck`. If there is no network, say the typecheck was not run rather than
   skipping silently.
3. `sam validate --lint`, then `sam build` when the SAM CLI is available. If it is not, say plainly that
   the template was linted by the convention checker but not validated by SAM/CloudFormation, because
   the checker cannot catch every schema error.
4. When changing this skill's own scaffold scripts or checker, run
   `python3 -m unittest discover -s <skill-dir>/tests`.

## Bundled files

- `assets/project-template/`: the full project (template.yaml, samconfig.toml, package.json, tsconfig,
  requirements-dev.txt, `src/shared`, courses/users/pre-token functions, sample events, README). Treat it
  as the source of truth for syntax.
- `scripts/scaffold.py`: create a project. `scripts/add_group.py`: add a function group.
  `scripts/check_conventions.py`: lint a project (`--json` for machine output).
- `tests/`: focused regression tests for the scaffold script and convention checker.
- `references/template-yaml.md`: anatomy of `template.yaml`, policy templates, esbuild settings.
- `references/auth-and-pretoken.md`: JWT authorizer, scope model, the V2 trigger event and response.
- `references/function-groups.md`: grouping rules, route/scope naming, ownership checks, data model.
- `references/samconfig-and-deploy.md`: environments, commands, CI, troubleshooting.
