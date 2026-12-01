import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { apiFetch } from "./api";
import { getCurrentUser } from "./dal";

export type Post = { slug: string; title: string; summary: string; body: string; publishedAt: string; updatedAt: string };
export type Note = { id: string; text: string };

// ---------------------------------------------------------------------------------------------
// Public content: cached on the server and prerendered into the static shell.
// Replace the apiFetch calls with your backend; the cache policy stays at the call site.
// ---------------------------------------------------------------------------------------------

export async function getAllPosts(): Promise<Post[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("posts");
  return apiFetch<Post[]>("/posts");
}

export async function getPost(slug: string): Promise<Post | null> {
  "use cache";
  cacheLife("days");
  cacheTag("posts", `post:${slug}`);
  try {
    return await apiFetch<Post>(`/posts/${encodeURIComponent(slug)}`);
  } catch (err) {
    if (err instanceof Error && "status" in err && err.status === 404) return null;
    throw err;
  }
}

// ---------------------------------------------------------------------------------------------
// Per-user content. A plain "use cache" scope cannot read cookies, so the exported getter resolves
// the user first and passes only the id into an UNEXPORTED cached function. Keeping it unexported
// means no caller can ask for another user's notes by passing a different id.
// ---------------------------------------------------------------------------------------------

export async function getNotes(): Promise<Note[]> {
  const user = await getCurrentUser();
  return getNotesByUserId(user.id);
}

async function getNotesByUserId(userId: string): Promise<Note[]> {
  "use cache";
  cacheLife("minutes");
  // Tags and cache keys are stored in plain text: use stable ids, never emails or tokens.
  cacheTag(`notes:${userId}`);
  return apiFetch<Note[]>(`/users/${encodeURIComponent(userId)}/notes`);
}
