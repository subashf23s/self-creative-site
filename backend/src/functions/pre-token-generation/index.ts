import { scopesForGroups } from "../../shared/scopes";

/**
 * Cognito "Pre token generation" trigger, event version 2 (LambdaVersion: V2_0).
 * Only the fields this function touches are typed here, to avoid depending on the
 * exact @types/aws-lambda version.
 *
 * V2 can customise the ACCESS token (V1 could only touch the ID token), which is what
 * the HTTP API JWT authorizer checks. Clients must therefore send the access token.
 */
interface PreTokenGenerationV2Event {
  version: string;
  triggerSource: string;
  userName?: string;
  request: {
    groupConfiguration?: { groupsToOverride?: string[] };
    scopes?: string[];
  };
  response: {
    claimsAndScopeOverrideDetails?: {
      accessTokenGeneration?: {
        scopesToAdd?: string[];
        scopesToSuppress?: string[];
        claimsToAddOrOverride?: Record<string, string>;
      };
    } | null;
  };
}

export const handler = async (
  event: PreTokenGenerationV2Event,
): Promise<PreTokenGenerationV2Event> => {
  const groups = event.request.groupConfiguration?.groupsToOverride ?? [];
  const scopesToAdd = scopesForGroups(groups);

  event.response = {
    claimsAndScopeOverrideDetails: {
      accessTokenGeneration: { scopesToAdd },
    },
  };

  // No user names or emails in the log line.
  console.info("Scopes assigned", {
    triggerSource: event.triggerSource,
    groupCount: groups.length,
    scopeCount: scopesToAdd.length,
  });

  // Cognito expects the (modified) event back; an exception here blocks the sign-in.
  return event;
};
