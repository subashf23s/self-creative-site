/**
 * Single source of truth for OAuth scopes and the group -> scope mapping.
 *
 * - template.yaml lists these exact strings under each event's AuthorizationScopes.
 *   `scripts/check_conventions.py` fails if a template scope is not defined here.
 * - The pre-token-generation Lambda reads GROUP_SCOPES to stamp scopes onto access tokens.
 * - Group names must match the AWS::Cognito::UserPoolGroup resources in template.yaml.
 */
export const SCOPES = {
  coursesRead: "courses:read",
  coursesWrite: "courses:write",
  coursesAdmin: "courses:admin",
  usersRead: "users:read",
  usersWrite: "users:write",
  usersAdmin: "users:admin",
} as const;

export type Scope = (typeof SCOPES)[keyof typeof SCOPES];

/** Granted to every authenticated user, even one who belongs to no group (least privilege). */
export const BASELINE_SCOPES: readonly Scope[] = [
  SCOPES.coursesRead,
  SCOPES.usersRead,
  SCOPES.usersWrite,
];

/** Extra scopes per Cognito group. Scopes are additive: a user in several groups gets the union. */
export const GROUP_SCOPES: Readonly<Record<string, readonly Scope[]>> = {
  student: [],
  instructor: [SCOPES.coursesWrite],
  admin: [SCOPES.coursesWrite, SCOPES.coursesAdmin, SCOPES.usersAdmin],
};

export function scopesForGroups(groups: readonly string[]): Scope[] {
  const scopes = new Set<Scope>(BASELINE_SCOPES);
  for (const group of groups) {
    for (const scope of GROUP_SCOPES[group] ?? []) scopes.add(scope);
  }
  return [...scopes].sort();
}
