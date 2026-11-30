import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { DEFAULT_PAGES, DEFAULT_SITE_SETTINGS } from "./seed-data";
import type { ContactSubmission, PageRecord, SiteSettings } from "@/types/cms";

interface LocalStoreData {
  settings: SiteSettings;
  pages: PageRecord[];
  submissions: ContactSubmission[];
}

const DATA_DIR = path.join(process.cwd(), ".data");
const STORE_PATH = path.join(DATA_DIR, "cms-store.json");

async function ensureStore(): Promise<LocalStoreData> {
  try {
    const raw = await fs.readFile(STORE_PATH, "utf8");
    return JSON.parse(raw) as LocalStoreData;
  } catch {
    const initial: LocalStoreData = {
      settings: DEFAULT_SITE_SETTINGS,
      pages: DEFAULT_PAGES,
      submissions: [],
    };
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(STORE_PATH, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }
}

async function writeStore(data: LocalStoreData): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(STORE_PATH, JSON.stringify(data, null, 2), "utf8");
}

export async function localGetSettings(): Promise<SiteSettings> {
  const store = await ensureStore();
  return store.settings;
}

export async function localUpdateSettings(
  patch: Partial<SiteSettings>,
): Promise<SiteSettings> {
  const store = await ensureStore();
  const updated: SiteSettings = {
    ...store.settings,
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  store.settings = updated;
  await writeStore(store);
  return updated;
}

export async function localListPages(onlyPublished: boolean): Promise<PageRecord[]> {
  const store = await ensureStore();
  const list = onlyPublished
    ? store.pages.filter((p) => p.status === "published")
    : store.pages;
  return [...list].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function localGetPage(
  slug: string,
  onlyPublished: boolean,
): Promise<PageRecord | null> {
  const store = await ensureStore();
  const page = store.pages.find((p) => p.slug === slug);
  if (!page) return null;
  if (onlyPublished && page.status !== "published") return null;
  return page;
}

export async function localCreatePage(
  input: Omit<PageRecord, "createdAt" | "updatedAt" | "publishedAt">,
): Promise<PageRecord> {
  const store = await ensureStore();
  if (store.pages.some((p) => p.slug === input.slug)) {
    throw new Error(`Page with slug "${input.slug}" already exists`);
  }
  const now = new Date().toISOString();
  const created: PageRecord = {
    ...input,
    createdAt: now,
    updatedAt: now,
    publishedAt: input.status === "published" ? now : undefined,
  };
  store.pages.push(created);
  await writeStore(store);
  return created;
}

export async function localUpdatePage(
  slug: string,
  patch: Partial<PageRecord>,
): Promise<PageRecord> {
  const store = await ensureStore();
  const idx = store.pages.findIndex((p) => p.slug === slug);
  if (idx === -1) throw new Error("Page not found");
  const existing = store.pages[idx];
  const now = new Date().toISOString();
  const nextStatus = patch.status ?? existing.status;
  const updated: PageRecord = {
    ...existing,
    ...patch,
    slug: existing.slug,
    updatedAt: now,
    publishedAt:
      nextStatus === "published" ? existing.publishedAt ?? now : undefined,
  };
  store.pages[idx] = updated;
  await writeStore(store);
  return updated;
}

export async function localDeletePage(slug: string): Promise<void> {
  if (slug === "home") throw new Error("The homepage cannot be deleted");
  const store = await ensureStore();
  store.pages = store.pages.filter((p) => p.slug !== slug);
  await writeStore(store);
}

export async function localSubmitContact(
  input: Omit<ContactSubmission, "id" | "createdAt">,
): Promise<ContactSubmission> {
  const store = await ensureStore();
  const item: ContactSubmission = {
    id: randomUUID(),
    ...input,
    createdAt: new Date().toISOString(),
  };
  store.submissions.unshift(item);
  await writeStore(store);
  return item;
}

export async function localListSubmissions(): Promise<ContactSubmission[]> {
  const store = await ensureStore();
  return store.submissions;
}
