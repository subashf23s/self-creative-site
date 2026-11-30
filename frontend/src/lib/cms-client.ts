import { cacheLife, cacheTag } from "next/cache";
import type { ContactSubmission, PageRecord, SiteSettings } from "@/types/cms";
import {
  localCreatePage,
  localDeletePage,
  localGetPage,
  localGetSettings,
  localListPages,
  localListSubmissions,
  localSubmitContact,
  localUpdatePage,
  localUpdateSettings,
} from "./local-store";

const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");

function hasRemoteApi(): boolean {
  return Boolean(API_BASE);
}

async function apiFetch<T>(
  path: string,
  options: RequestInit & { token?: string } = {},
): Promise<T> {
  if (!API_BASE) throw new Error("NEXT_PUBLIC_API_URL is not configured");
  const { token, headers, ...rest } = options;
  const res = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    cache: "no-store",
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => res.statusText);
    throw new Error(`API ${res.status}: ${errText}`);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

// ---------------------------------------------------------------------------
// Public Cached Reads (Next.js 16 Cache Components)
// ---------------------------------------------------------------------------

export async function getPublicSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("hours");
  cacheTag("site-settings");

  if (!hasRemoteApi()) return localGetSettings();
  return apiFetch<SiteSettings>("/public/settings");
}

export async function listPublicPages(): Promise<PageRecord[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("site-pages");

  if (!hasRemoteApi()) return localListPages(true);
  const data = await apiFetch<{ items: PageRecord[] }>("/public/pages");
  return data.items;
}

export async function getPublicPage(slug: string): Promise<PageRecord | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("site-pages", `page-${slug}`);

  if (!hasRemoteApi()) return localGetPage(slug, true);
  try {
    return await apiFetch<PageRecord>(`/public/pages/${encodeURIComponent(slug)}`);
  } catch {
    return null;
  }
}

export async function submitPublicContact(
  input: Omit<ContactSubmission, "id" | "createdAt">,
): Promise<ContactSubmission> {
  if (!hasRemoteApi()) return localSubmitContact(input);
  return apiFetch<ContactSubmission>("/public/contact", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

// ---------------------------------------------------------------------------
// Admin Uncached Operations (require verified admin token)
// ---------------------------------------------------------------------------

export async function listAdminPages(token: string): Promise<PageRecord[]> {
  if (!hasRemoteApi()) return localListPages(false);
  const data = await apiFetch<{ items: PageRecord[] }>("/admin/pages", { token });
  return data.items;
}

export async function getAdminPage(
  slug: string,
  token: string,
): Promise<PageRecord | null> {
  if (!hasRemoteApi()) return localGetPage(slug, false);
  try {
    return await apiFetch<PageRecord>(
      `/admin/pages/${encodeURIComponent(slug)}`,
      { token },
    );
  } catch {
    return null;
  }
}

export async function createAdminPage(
  input: Omit<PageRecord, "createdAt" | "updatedAt" | "publishedAt">,
  token: string,
): Promise<PageRecord> {
  if (!hasRemoteApi()) return localCreatePage(input);
  return apiFetch<PageRecord>("/admin/pages", {
    method: "POST",
    token,
    body: JSON.stringify(input),
  });
}

export async function updateAdminPage(
  slug: string,
  patch: Partial<PageRecord>,
  token: string,
): Promise<PageRecord> {
  if (!hasRemoteApi()) return localUpdatePage(slug, patch);
  return apiFetch<PageRecord>(`/admin/pages/${encodeURIComponent(slug)}`, {
    method: "PUT",
    token,
    body: JSON.stringify(patch),
  });
}

export async function publishAdminPage(
  slug: string,
  status: "draft" | "published",
  token: string,
): Promise<PageRecord> {
  if (!hasRemoteApi()) return localUpdatePage(slug, { status });
  return apiFetch<PageRecord>(
    `/admin/pages/${encodeURIComponent(slug)}/publish`,
    {
      method: "POST",
      token,
      body: JSON.stringify({ status }),
    },
  );
}

export async function deleteAdminPage(
  slug: string,
  token: string,
): Promise<void> {
  if (!hasRemoteApi()) return localDeletePage(slug);
  await apiFetch<void>(`/admin/pages/${encodeURIComponent(slug)}`, {
    method: "DELETE",
    token,
  });
}

export async function getAdminSettings(token: string): Promise<SiteSettings> {
  if (!hasRemoteApi()) return localGetSettings();
  return apiFetch<SiteSettings>("/public/settings", { token });
}

export async function updateAdminSettings(
  patch: Partial<SiteSettings>,
  token: string,
): Promise<SiteSettings> {
  if (!hasRemoteApi()) return localUpdateSettings(patch);
  return apiFetch<SiteSettings>("/admin/settings", {
    method: "PUT",
    token,
    body: JSON.stringify(patch),
  });
}

export async function listAdminSubmissions(
  token: string,
): Promise<ContactSubmission[]> {
  if (!hasRemoteApi()) return localListSubmissions();
  const data = await apiFetch<{ items: ContactSubmission[] }>(
    "/admin/submissions",
    { token },
  );
  return data.items;
}
