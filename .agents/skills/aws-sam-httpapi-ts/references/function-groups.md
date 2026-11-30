# Function groups: one Lambda per group of APIs

## Contents
- What counts as a group
- Naming rules
- Adding a group
- Route-level vs resource-level authorization
- Data model used by the template
- When to split a group

## What counts as a group

A group is a domain noun with its own scopes: `courses`, `users`, `orders`, `reviews`. Put every route that
shares the same noun, data, and policy needs in one function, public and protected alike. The courses group
holds the public catalogue (`GET /courses`, `GET /courses/{courseId}`), the learner/instructor view
(`GET /courses/mine`), and the write routes (`POST`, `PATCH`, `DELETE`), because they read and write the same
items with the same IAM permissions.

Why not one Lambda per route: more deployments, more cold starts, and a role per route that is nearly
identical. Why not one Lambda for everything: the role becomes the union of every permission and a bug in one
domain affects all.

## Naming rules

| Thing | Rule | Example |
|---|---|---|
| Folder | kebab-case under `src/functions/` | `src/functions/course-reviews/` |
| Logical ID | `PascalCase` + `Function` | `CourseReviewsFunction` |
| Event ID | verb + path segments, no punctuation | `ListMyCourses`, `GetPublicCourse` |
| Scope | `resource:action`, lower case | `courses:read`, `courses:write`, `courses:admin` |
| Route keys in code | identical to `Method Path` in the event | `"GET /courses/{courseId}"` |

Actions: `read` (view what the caller may see), `write` (create/change own), `admin` (act on anything). Add
finer actions (`courses:publish`) only when a distinct group of people needs them.

## Adding a group

1. `python3 scripts/add_group.py --name <group> --table <crud|read|write|none> --route "<METHOD> <path> :: <public|scopeA,scopeB>" ...`
2. Add new scopes to `SCOPES` in `src/shared/scopes.ts` and grant them (`BASELINE_SCOPES` or `GROUP_SCOPES`).
3. Implement the stubs. Use `ctx.requireAuth()`, `ctx.param()`, `ctx.query()`, `ctx.body()` and the
   validation helpers; throw `HttpError` helpers (`notFound()`, `forbidden()`, ...) rather than building error
   responses by hand.
4. `python3 scripts/check_conventions.py .` and `npm run typecheck`.

Manual equivalent: copy a function block from `template.yaml` (including `Metadata`), change `CodeUri`,
`Description`, `Policies`, `Events`, create `src/functions/<group>/index.ts` with a `createRouter({...})`.

## Route-level vs resource-level authorization

Two layers, both needed:

1. **Route-level** (API Gateway): "may this caller use this endpoint at all?" Declared as
   `AuthorizationScopes`. Cheap, runs before Lambda.
2. **Resource-level** (handler): "may this caller touch this particular item?" Needs data, so it lives in
   code. Example in the courses group: `PATCH /courses/{courseId}` allows `courses:write` or
   `courses:admin` at the route, then the handler lets the owner edit their own course and only a
   `courses:admin` caller edit someone else's.

Never trust identifiers from the request for ownership. "My" data is keyed by the token's `sub`
(`ctx.requireAuth().sub`), never by a user id in the path or body.

## Data model used by the template

One table (`AppTable`) with `pk`/`sk` and two GSIs, so every group shares one table and one policy
template parameter.

| Item | pk | sk | GSI1 (`gsi1pk` / `gsi1sk`) | GSI2 (`gsi2pk` / `gsi2sk`) |
|---|---|---|---|---|
| Course | `COURSE#<id>` | `META` | `COURSES#PUBLISHED` / `<createdAt>#<id>` (only while published) | `OWNER#<sub>` / `<createdAt>#<id>` |
| User profile | `USER#<sub>` | `PROFILE` | none | none |

This is why `GET /courses` (public list) queries GSI1 and `GET /courses/mine` queries GSI2: both are single
queries with no scan. A new group should reuse the same pattern (a `<TYPE>#<id>` partition, an `OWNER#<sub>`
index for "mine") and add a third GSI only when a new access pattern needs it. The SAM Read/Write/Crud
templates already cover the table's indexes.

Pagination is cursor-based (`limit`, `cursor` = base64url of DynamoDB's `LastEvaluatedKey`) via
`encodeCursor`/`decodeCursor`.

## When to split a group

Split into a second function when one of these is true: the routes need clearly different IAM permissions
(for example one route calls S3 and the rest do not), a route needs far more memory or a longer timeout than
the rest, or the bundle has grown large enough to hurt cold starts. Otherwise keep it together.
