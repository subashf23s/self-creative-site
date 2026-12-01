"use server";

import { redirect } from "next/navigation";
import { createSession, deleteSession } from "@/lib/session";
import { authenticate } from "@/lib/users";
import { LoginSchema, type FormState } from "@/lib/validation";
import { safeRedirectPath } from "@/lib/redirect";

/**
 * Expected failures (bad input, wrong password) are returned as values for useActionState.
 * Only unexpected failures throw, and those reach the nearest error boundary.
 */
export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = LoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { errors: z_flatten(parsed.error) };
  }

  const user = await authenticate(parsed.data.email, parsed.data.password);
  // One message for unknown email and wrong password: do not reveal which accounts exist.
  if (!user) return { message: "Incorrect email or password." };

  await createSession({ userId: user.id, role: user.role }); // new cookie each login prevents fixation
  redirect(safeRedirectPath(formData.get("next"))); // redirect() throws, so keep it outside try/catch
}

export async function logout() {
  await deleteSession();
  redirect("/login");
}

function z_flatten(error: { issues: { path: PropertyKey[]; message: string }[] }) {
  const out: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    (out[key] ??= []).push(issue.message);
  }
  return out;
}
