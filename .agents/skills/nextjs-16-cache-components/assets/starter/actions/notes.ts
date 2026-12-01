"use server";

import { updateTag } from "next/cache";
import { verifySession } from "@/lib/dal";
import { apiFetch } from "@/lib/api";
import { NoteSchema, type FormState } from "@/lib/validation";

/**
 * Server Actions are public POST endpoints: re-check the session inside every one, never rely on the
 * page that rendered the form.
 */
export async function addNote(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await verifySession();

  const parsed = NoteSchema.safeParse({ text: formData.get("text") });
  if (!parsed.success) {
    return { errors: { text: parsed.error.issues.map((i) => i.message) } };
  }

  try {
    await apiFetch(`/users/${encodeURIComponent(session.userId)}/notes`, {
      method: "POST",
      body: parsed.data,
    });
  } catch {
    return { message: "Could not save your note. Please try again." };
  }

  // updateTag expires the entry immediately and the next read waits for fresh data, which is what a
  // user who just saved expects (read-your-writes). Use revalidateTag(tag, "max") for background refresh.
  updateTag(`notes:${session.userId}`);
  return { message: "Saved." };
}
