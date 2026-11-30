/**
 * Single source of truth for OAuth scopes and the group -> scope mapping.
 *
 * - template.yaml lists these exact strings under each event's AuthorizationScopes.
 *   `scripts/check_conventions.py` fails if a template scope is not defined here.
 * - The pre-token-generation Lambda reads GROUP_SCOPES to stamp scopes onto access tokens.
 * - Group names must match the AWS::Cognito::UserPoolGroup resources in template.yaml.
 */
export const SCOPES = {
  pagesRead: "pages:read",
  pagesWrite: "pages:write",
  pagesPublish: "pages:publish",
  settingsRead: "settings:read",
  settingsWrite: "settings:write",
  submissionsRead: "submissions:read",
} as const;

export type Scope = (typeof SCOPES)[keyof typeof SCOPES];

/** Granted to every authenticated user (least privilege). */
export const BASELINE_SCOPES: readonly Scope[] = [
  SCOPES.pagesRead,
  SCOPES.settingsRead,
];

/** Extra scopes per Cognito group. Scopes are additive: a user in several groups gets the union. */
export const GROUP_SCOPES: Readonly<Record<string, readonly Scope[]>> = {
  editor: [SCOPES.pagesWrite],
  admin: [
    SCOPES.pagesWrite,
    SCOPES.pagesPublish,
    SCOPES.settingsWrite,
    SCOPES.submissionsRead,
  ],
};

export function scopesForGroups(groups: readonly string[]): Scope[] {
  const scopes = new Set<Scope>(BASELINE_SCOPES);
  for (const group of groups) {
    for (const scope of GROUP_SCOPES[group] ?? []) scopes.add(scope);
  }
  return [...scopes].sort();
}
