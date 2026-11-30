# Auth: JWT authorizer, scopes, and the pre-token-generation trigger

## Contents
- How a request is authorized
- Scope model
- The pre-token-generation function (event V2)
- Pitfalls
- Testing

## How a request is authorized

1. The user signs in with Cognito (hosted UI, authorization-code flow, or SRP).
2. Cognito calls `PreTokenGenerationFunction` with the user's groups; the function returns scopes to add.
3. The client calls the API with `Authorization: Bearer <access token>`.
4. API Gateway's JWT authorizer verifies signature, issuer, expiry, and audience/`client_id`, then checks that
   the token's `scope` contains at least one of the route's `AuthorizationScopes`. Failure returns 401
   (bad/missing token) or 403 (valid token, wrong scope) without invoking Lambda.
5. Lambda receives `requestContext.authorizer.jwt` with `claims` and `scopes`. Handlers use it only for
   resource-level rules such as "only the owner, or an admin".

Public routes (`Authorizer: NONE`) get no `authorizer` object in the event, so `ctx.auth` is `undefined`.

## Scope model

- Scope strings look like `resource:action` (`courses:read`, `courses:write`, `courses:admin`).
- `src/shared/scopes.ts` is the single definition: `SCOPES` (names), `BASELINE_SCOPES` (every signed-in
  user), `GROUP_SCOPES` (extras per Cognito group). A user in several groups receives the union.
- Baseline is deliberately read-only plus the user's own profile. A signed-in user with no group is not an
  admin by accident.
- `template.yaml` refers to the same strings. `check_conventions.py` fails when a route uses a scope that
  `scopes.ts` does not define.
- Group names in `GROUP_SCOPES` must match the `AWS::Cognito::UserPoolGroup` `GroupName`s. Unknown groups are
  ignored (they receive only the baseline).

Typical progression: `student` (baseline) -> `instructor` (+ `courses:write`) -> `admin` (+ `courses:admin`,
`users:admin`). Use `Precedence` on the groups only if you also rely on IAM role selection; it does not
affect scopes here.

## The pre-token-generation function (event V2)

Configured on the pool as:

```yaml
LambdaConfig:
  PreTokenGenerationConfig:
    LambdaArn: !GetAtt PreTokenGenerationFunction.Arn
    LambdaVersion: V2_0
```

plus an `AWS::Lambda::Permission` for `cognito-idp.amazonaws.com` with `SourceArn: !GetAtt UserPool.Arn`.
Use these explicit resources instead of a SAM `Cognito` event source, which cannot set `LambdaVersion`.
V2_0 needs the pool tier `ESSENTIALS` or `PLUS`.

Input (fields used):

```json
{
  "version": "2",
  "triggerSource": "TokenGeneration_Authentication",
  "request": {
    "groupConfiguration": { "groupsToOverride": ["instructor"] },
    "scopes": ["openid", "email"]
  },
  "response": { "claimsAndScopeOverrideDetails": null }
}
```

Output: return the same event with the response filled in.

```json
{
  "response": {
    "claimsAndScopeOverrideDetails": {
      "accessTokenGeneration": { "scopesToAdd": ["courses:read", "courses:write", "users:read", "users:write"] }
    }
  }
}
```

`accessTokenGeneration` also supports `scopesToSuppress`, `claimsToAddOrOverride` and `claimsToSuppress`;
`idTokenGeneration` and `groupOverrideDetails` exist alongside it. Triggers fire for sign-in, new-password
challenge, device authentication, hosted-UI sign-in and token refresh, so scopes are recomputed at refresh
from the user's then-current groups.

Cognito allows the function 5 seconds. Keep it free of network calls; the group list arrives in the event,
which is why no database lookup is needed. An exception thrown here blocks the user's sign-in.

## Pitfalls

- **ID token vs access token.** Only the access token carries the added scopes. If every call returns 403,
  the client is probably sending the ID token.
- **Array claims arrive flattened.** In `requestContext.authorizer.jwt.claims`, `cognito:groups` is a string
  like `"[admin instructor]"`. Use `parseListClaim` from `src/shared/auth.ts`; `jwt.scopes` is already an array.
- **Scopes lag group changes.** A token keeps the scopes it was issued with until it expires or is refreshed.
  After moving someone between groups, they get new scopes at the next refresh/sign-in (up to the access
  token lifetime, 60 minutes by default). Global sign-out revokes refresh tokens so the user must sign in
  again, but an access token that was already issued stays valid until it expires.
- **Any-of semantics.** `AuthorizationScopes: [a, b]` accepts a token with `a` or `b`.
- **No email in access tokens.** Identify users by `sub`. Profile data belongs in the table.
- **Cycle risk.** The pool references the function; the function (and `Globals.Function`) must not reference
  the pool or its client.
- **Machine-to-machine (client credentials) tokens** use a different trigger event version. This template
  covers user sign-in only; add a V3_0 handler if M2M clients are needed.
- **Verify the scope behaviour on a deployed stack.** `sam local start-api` does not execute the JWT
  authorizer, so local tests prove handler logic, not scope enforcement.

## Testing

- Handler logic: `sam local invoke CoursesFunction -e events/courses-create.json --env-vars events/env.local.json`.
- Trigger logic: `sam local invoke PreTokenGenerationFunction -e events/pre-token-v2.json`.
- End to end after deploy: create a user, add it to a group
  (`aws cognito-idp admin-add-user-to-group ...`), sign in, decode the access token (look at `scope` and
  `cognito:groups`), then call a protected route with it, and call a route needing a scope the user lacks to
  confirm a 403.
