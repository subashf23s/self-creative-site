# {{PROJECT_NAME}}

AWS SAM backend: **HTTP API** (payload format 2.0) + **Lambda** (Node.js 24, TypeScript, arm64) with a
**Cognito JWT authorizer**. A pre-token-generation trigger stamps OAuth scopes on the access token based on
the user's Cognito groups, and each route declares the scopes it needs.

## Layout

```
template.yaml                 Globals, API, Cognito, DynamoDB, one Lambda per API group
samconfig.toml                dev (default) / staging / prod deploy settings
src/shared/                   scopes, auth, router, http, validation, dynamo helpers
src/functions/courses/        Courses API group
src/functions/users/          Users API group
src/functions/pre-token-generation/   Cognito trigger: groups -> scopes
events/                       sample payloads for `sam local invoke -e`
scripts/check_conventions.py  lints template.yaml + samconfig.toml against the project rules
scripts/add_group.py          adds a new function group (template + handler stub)
```

## Routes and scopes

| Route | Function | Auth |
|---|---|---|
| `GET /courses` | Courses | public |
| `GET /courses/{courseId}` | Courses | public |
| `GET /courses/mine` | Courses | `courses:read` |
| `POST /courses` | Courses | `courses:write` |
| `PATCH /courses/{courseId}` | Courses | `courses:write` or `courses:admin` (owner or admin) |
| `DELETE /courses/{courseId}` | Courses | `courses:admin` |
| `GET /users/me` | Users | `users:read` |
| `PUT /users/me` | Users | `users:write` |

When a route lists several scopes, the token needs **any one** of them.

## Groups and scopes

Every signed-in user gets `courses:read`, `users:read`, `users:write`. Groups add more (edit
`src/shared/scopes.ts`, then redeploy):

| Group | Extra scopes |
|---|---|
| `student` | none |
| `instructor` | `courses:write` |
| `admin` | `courses:write`, `courses:admin`, `users:admin` |

Clients must send the **access token** (not the ID token) as `Authorization: Bearer <token>`. Scopes are
added when a token is issued, so after changing a user's groups they get the new scopes at their next
sign-in or token refresh.

## Everyday commands

Prerequisites: Node.js 24, Python 3.11+, and the AWS SAM CLI. Install the convention checker's Python
dependency once with `python3 -m pip install -r requirements-dev.txt`.

```bash
npm install
npm run typecheck          # tsc --noEmit
npm run check              # convention lint for template.yaml and samconfig.toml
npm run validate           # sam validate --lint
npm run deploy             # dev
npm run deploy:staging
npm run deploy:prod
```

Add a user to a group:

```bash
aws cognito-idp admin-add-user-to-group --user-pool-id <UserPoolId> --username <email> --group-name instructor
```

## Adding an API group

```bash
python3 scripts/add_group.py --name orders \
  --route "GET /orders/public :: public" \
  --route "GET /orders/mine :: orders:read" \
  --route "POST /orders :: orders:write"
```

Then add the new scopes to `src/shared/scopes.ts` (`SCOPES` and the group mapping), implement the handler
stubs, and run `npm run check`.

## Local testing

`sam local invoke CoursesFunction -e events/courses-create.json --env-vars events/env.local.json`
(copy `events/env.local.example.json` first and fill in a deployed table name). `sam local start-api`
does not run the JWT authorizer, so scope rules are only verifiable on a deployed stack.
