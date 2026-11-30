"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import {
  authenticateAdmin,
  clearAdminSessionCookie,
  requireAdminSession,
  setAdminSessionCookie,
} from "@/lib/auth";
import {
  createAdminPage,
  deleteAdminPage,
  publishAdminPage,
  updateAdminPage,
  updateAdminSettings,
} from "@/lib/cms-client";
import { starterSectionsForPageType } from "@/lib/seed-data";
import type { PageRecord, PageType, SiteSettings } from "@/types/cms";

export async function loginAdminAction(
  _prevState: { error?: string } | undefined,
  formData: FormData,
): Promise<{ error?: string }> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  const result = await authenticateAdmin(email, password);
  if (!result.ok) {
    return { error: result.error };
  }

  await setAdminSessionCookie(result.session);
  redirect("/admin");
}

export async function logoutAdminAction(): Promise<void> {
  await clearAdminSessionCookie();
  redirect("/admin/login");
}

export async function createPageAction(input: {
  title: string;
  slug: string;
  pageType: PageType;
  useStarterSections: boolean;
  publishImmediately: boolean;
}): Promise<PageRecord> {
  const session = await requireAdminSession();
  const cleanSlug = input.slug
    .trim()
    .toLowerCase()
    .replace(/^\/+|\/+$/g, "")
    .replace(/[^a-z0-9-/]+/g, "-")
    .replace(/-+/g, "-");

  if (!cleanSlug || cleanSlug === "admin" || cleanSlug.startsWith("admin/")) {
    throw new Error("Invalid slug");
  }

  const created = await createAdminPage(
    {
      slug: cleanSlug,
      title: input.title.trim(),
      pageType: input.pageType,
      status: input.publishImmediately ? "published" : "draft",
      seo: {
        metaTitle: input.title.trim(),
        metaDescription: "",
      },
      sections: input.useStarterSections
        ? starterSectionsForPageType(input.pageType)
        : [],
    },
    session.accessToken,
  );

  updateTag("site-pages");
  updateTag(`page-${created.slug}`);
  return created;
}

export async function savePageAction(
  slug: string,
  patch: Partial<PageRecord>,
): Promise<PageRecord> {
  const session = await requireAdminSession();
  const updated = await updateAdminPage(slug, patch, session.accessToken);
  updateTag("site-pages");
  updateTag(`page-${slug}`);
  return updated;
}

export async function togglePublishAction(
  slug: string,
  status: "draft" | "published",
): Promise<PageRecord> {
  const session = await requireAdminSession();
  const updated = await publishAdminPage(slug, status, session.accessToken);
  updateTag("site-pages");
  updateTag(`page-${slug}`);
  return updated;
}

export async function deletePageAction(slug: string): Promise<void> {
  const session = await requireAdminSession();
  await deleteAdminPage(slug, session.accessToken);
  updateTag("site-pages");
  updateTag(`page-${slug}`);
}

export async function saveSettingsAction(
  patch: Partial<SiteSettings>,
): Promise<SiteSettings> {
  const session = await requireAdminSession();
  const updated = await updateAdminSettings(patch, session.accessToken);
  updateTag("site-settings");
  return updated;
}
