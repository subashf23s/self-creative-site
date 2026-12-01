import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";

const COOKIE_NAME = "cms_admin_session";
const SESSION_SECRET =
  process.env.SESSION_SECRET ?? "dev-local-cms-session-secret-change-in-prod";
const DEMO_ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "admin@example.com";
const DEMO_ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "Admin123!";

export interface AdminSession {
  email: string;
  accessToken: string;
  exp: number;
}

function sign(payloadB64: string): string {
  return createHmac("sha256", SESSION_SECRET)
    .update(payloadB64)
    .digest("base64url");
}

function encodeSession(session: AdminSession): string {
  const payloadB64 = Buffer.from(JSON.stringify(session), "utf8").toString(
    "base64url",
  );
  return `${payloadB64}.${sign(payloadB64)}`;
}

function decodeSession(raw: string | undefined): AdminSession | null {
  if (!raw) return null;
  const parts = raw.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, sig] = parts;
  const expectedSig = sign(payloadB64);
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8"),
    ) as AdminSession;
    if (!parsed.email || !parsed.accessToken || parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function authenticateAdmin(
  email: string,
  password: string,
): Promise<{ ok: true; session: AdminSession } | { ok: false; error: string }> {
  const cognitoClientId = process.env.COGNITO_CLIENT_ID;
  const cognitoRegion = process.env.COGNITO_REGION ?? "us-east-1";

  if (cognitoClientId) {
    const res = await fetch(
      `https://cognito-idp.${cognitoRegion}.amazonaws.com/`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-amz-json-1.1",
          "X-Amz-Target": "AWSCognitoIdentityProviderService.InitiateAuth",
        },
        body: JSON.stringify({
          AuthFlow: "USER_PASSWORD_AUTH",
          ClientId: cognitoClientId,
          AuthParameters: {
            USERNAME: email,
            PASSWORD: password,
          },
        }),
      },
    );
    const data = (await res.json()) as {
      AuthenticationResult?: { AccessToken?: string; ExpiresIn?: number };
      message?: string;
    };
    if (!res.ok || !data.AuthenticationResult?.AccessToken) {
      return {
        ok: false,
        error: data.message ?? "Invalid Cognito credentials",
      };
    }
    const expiresInMs = (data.AuthenticationResult.ExpiresIn ?? 3600) * 1000;
    return {
      ok: true,
      session: {
        email,
        accessToken: data.AuthenticationResult.AccessToken,
        exp: Date.now() + expiresInMs,
      },
    };
  }

  // Local development mode fallback
  if (
    email.trim().toLowerCase() === DEMO_ADMIN_EMAIL.toLowerCase() &&
    password === DEMO_ADMIN_PASSWORD
  ) {
    return {
      ok: true,
      session: {
        email: DEMO_ADMIN_EMAIL,
        accessToken: "local-dev-admin-token",
        exp: Date.now() + 1000 * 60 * 60 * 12,
      },
    };
  }

  return { ok: false, error: "Invalid email or password" };
}

export async function setAdminSessionCookie(session: AdminSession): Promise<void> {
  const store = await cookies();
  store.set(COOKIE_NAME, encodeSession(session), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.floor((session.exp - Date.now()) / 1000),
  });
}

export async function clearAdminSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const store = await cookies();
  return decodeSession(store.get(COOKIE_NAME)?.value);
}

export async function requireAdminSession(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return session;
}

/** Use from a page component inside its own Suspense boundary, not from a Server Action. */
export async function requireAdminSessionForRender(): Promise<AdminSession> {
  await connection();
  return requireAdminSession();
}
